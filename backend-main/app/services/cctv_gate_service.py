# app/services/cctv_gate_service.py

import time
from app.services import weather_service
from app.services.kma_observation_service import get_gyeonggi_precipitation_alerts
from app.services.gemma_service import judge_weather_gate

_GATE_CACHE = {
    "checked_at": 0,
    "result": None,
}

GATE_CACHE_SECONDS = 600


def _build_gyeonggi_weather_summary(rainy_stations: list) -> str:
    parts = [
        f"{s['station']} {s['precipitation']}mm (관측시각 {s['observed_at']})"
        for s in rainy_stations
    ]
    return "경기권 강수 관측: " + ", ".join(parts)


def _check_weather() -> tuple:
    """
    (dangerous: bool, weather_summary: str, weather_alerts: list) 반환.
    더미 모드면 기존 전국 특보 더미 시나리오를 그대로 쓰고,
    실제 API 모드면 CCTV가 있는 경기권 ASOS 관측소 강수량만 확인한다.
    """
    if weather_service.USE_DUMMY:
        dangerous, alerts = weather_service.is_dangerous()
        weather_summary = (
            weather_service.build_weather_summary(alerts[0]) if dangerous and alerts else ""
        )
        return dangerous, weather_summary, alerts

    rainy_stations = get_gyeonggi_precipitation_alerts()
    dangerous = len(rainy_stations) > 0
    weather_summary = _build_gyeonggi_weather_summary(rainy_stations) if dangerous else ""
    return dangerous, weather_summary, rainy_stations


def get_cctv_monitoring_gate() -> dict:
    now = time.time()

    if (
        _GATE_CACHE["result"] is not None
        and now - _GATE_CACHE["checked_at"] < GATE_CACHE_SECONDS
    ):
        return {
            **_GATE_CACHE["result"],
            "cached": True,
        }

    try:
        dangerous, weather_summary, alerts = _check_weather()
    except Exception as e:
        result = {
            "monitoring_required": False,
            "risk_level": "NORMAL",
            "reason": f"기상청 API 조회 실패로 CCTV AI 감시를 대기합니다: {e}",
            "weather_summary": "",
            "weather_alerts": [],
            "gate_result": {
                "monitoring_required": False,
                "risk_level": "NORMAL",
                "reason": "기상청 API 조회 실패",
            },
        }

        _GATE_CACHE["checked_at"] = now
        _GATE_CACHE["result"] = result
        return {**result, "cached": False}

    if not dangerous or not alerts:
        result = {
            "monitoring_required": False,
            "risk_level": "NORMAL",
            "reason": "현재 경기권에 위험 기상(강수/특보)이 없어 CCTV AI 감시를 대기합니다.",
            "weather_summary": "",
            "weather_alerts": [],
            "gate_result": {
                "monitoring_required": False,
                "risk_level": "NORMAL",
                "reason": "현재 위험 기상 없음",
            },
        }

        _GATE_CACHE["checked_at"] = now
        _GATE_CACHE["result"] = result
        return {**result, "cached": False}

    try:
        gate_result = judge_weather_gate(weather_summary)
    except Exception as e:
        result = {
            "monitoring_required": False,
            "risk_level": "CAUTION",
            "reason": f"Gemma Gate 판단 실패로 CCTV AI 감시를 대기합니다: {e}",
            "weather_summary": weather_summary,
            "weather_alerts": alerts,
            "gate_result": {
                "monitoring_required": False,
                "risk_level": "CAUTION",
                "reason": "Gemma Gate 판단 실패",
            },
        }

        _GATE_CACHE["checked_at"] = now
        _GATE_CACHE["result"] = result
        return {**result, "cached": False}

    monitoring_required = gate_result.get("monitoring_required", False)

    if isinstance(monitoring_required, str):
        monitoring_required = monitoring_required.lower() == "true"

    result = {
        "monitoring_required": monitoring_required,
        "risk_level": gate_result.get("risk_level", "CAUTION"),
        "reason": gate_result.get("reason", "Gemma Gate 판단 완료"),
        "weather_summary": weather_summary,
        "weather_alerts": alerts,
        "gate_result": gate_result,
    }

    _GATE_CACHE["checked_at"] = now
    _GATE_CACHE["result"] = result

    return {**result, "cached": False}
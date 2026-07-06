import os
import requests
from dotenv import load_dotenv

load_dotenv()

KMA_API_KEY = os.getenv("WEATHER_API_KEY")
BASE_URL = "https://apihub.kma.go.kr/api/typ01/url/wrn_met_data.php"

# 더미 모드 (True: 더미 데이터 사용, False: 실제 기상청 API 사용)
USE_DUMMY = os.getenv("USE_DUMMY_WEATHER", "false").lower() == "true"

# 더미 날씨 시나리오 ("RAIN", "SNOW", "CLEAR" 중 선택)
DUMMY_WEATHER = os.getenv("DUMMY_WEATHER", "SNOW").upper()

# 악천후 특보 코드
DANGEROUS_WRN = {
    "R": "호우",
    "S": "대설",
    "F": "안개",
    "W": "강풍",
    "T": "태풍",
}

# 경기도 및 하위 행정구역 특보구역코드 (REG_UP=L1010000 기준, wrn_reg API로 확인)
GYEONGGI_REG_IDS = {
    "L1010000", "L1010200", "L1010300", "L1010400", "L1010500", "L1010600", "L1010700",
    "L1011100", "L1011200", "L1011300", "L1011400", "L1011500", "L1011600", "L1011700",
    "L1011900", "L1012000", "L1012100", "L1012200", "L1012300", "L1012400", "L1012500",
    "L1012600", "L1012700", "L1012800", "L1013000", "L1013100", "L1013200", "L1013400",
    "L1013700", "L1013710", "L1013720", "L1013730", "L1013800", "L1013810", "L1013820",
    "L1013830", "L1013900", "L1013910", "L1013920", "L1014400", "L1014410", "L1014420",
}

DUMMY_SCENARIOS = {
    "RAIN": (True, [{
        "wrn_code": "R",
        "wrn_name": "HEAVY_RAIN",
        "level": "경보",
        "reg_id": "11B00000",
        "tm_fc": "202506010600",
    }]),
    "SNOW": (True, [{
        "wrn_code": "S",
        "wrn_name": "HEAVY_SNOW",
        "level": "주의보",
        "reg_id": "11B00000",
        "tm_fc": "202506010600",
    }]),
    "CLEAR": (False, []),
}

def get_weather_alerts():
    if not KMA_API_KEY:
        raise RuntimeError("WEATHER_API_KEY가 설정되지 않았습니다.")

    params = {
        "reg": "0",
        "wrn": "A",
        "tmfc1": "",
        "tmfc2": "",
        "disp": "0",
        "help": "1",
        "authKey": KMA_API_KEY,
    }
    response = requests.get(BASE_URL, params=params, timeout=30)
    response.raise_for_status()
    return response.text

def parse_alerts(raw_text: str) -> list:
    alerts = []
    for line in raw_text.splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        parts = [p.strip() for p in line.split(',')]
        if len(parts) < 7:
            continue
        wrn_code = parts[5]
        lvl = parts[6]
        reg_id = parts[4]
        if wrn_code in DANGEROUS_WRN and lvl in ["2", "3"] and reg_id in GYEONGGI_REG_IDS:
            alerts.append({
                "wrn_code": wrn_code,
                "wrn_name": DANGEROUS_WRN[wrn_code],
                "level": "경보" if lvl == "3" else "주의보",
                "reg_id": reg_id,
                "tm_fc": parts[0],
            })
    return alerts

def _dummy_is_dangerous() -> tuple:
    """
    시연용 더미 날씨 데이터.
    DUMMY_WEATHER 변수로 시나리오 전환 ("RAIN", "SNOW", "CLEAR").
    USE_DUMMY = False 로 바꾸면 실제 API로 자동 전환.
    """
    scenario = DUMMY_SCENARIOS.get(DUMMY_WEATHER)

    if scenario is None:
        raise ValueError(f"DUMMY_WEATHER 값이 잘못됐어: {DUMMY_WEATHER} (RAIN, SNOW, CLEAR 중 선택)")

    return scenario

def is_dangerous() -> tuple:
    if USE_DUMMY:
        return _dummy_is_dangerous()

    raw = get_weather_alerts()
    alerts = parse_alerts(raw)
    return len(alerts) > 0, alerts

def build_weather_summary(alert: dict) -> str:
    """
    Gemma에 원문 전체를 보내지 않고,
    필요한 정보만 짧게 요약해서 토큰 사용량을 줄인다.
    """
    return (
        f"{alert['wrn_name']} {alert['level']} 발령 "
        f"(구역: {alert['reg_id']}, 발표시각: {alert['tm_fc']})"
    )
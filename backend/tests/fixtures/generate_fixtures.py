"""
Synthetic fixture generator for Phase 5 OCR tests.

Generates PNG images containing realistic-looking mock document text
using Pillow's ImageDraw — no real PII is used or included.
Run once to regenerate fixtures: python -m backend.tests.fixtures.generate_fixtures
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FIXTURE_DIR = Path(__file__).parent


def _make_image(lines: list[str], filename: str, width: int = 600, height: int = 400) -> None:
    img = Image.new("L", (width, height), color=255)  # white grayscale
    draw = ImageDraw.Draw(img)

    # Try to use a monospace font; fall back to default PIL bitmap font
    try:
        font = ImageFont.truetype("cour.ttf", 18)  # Courier New, Windows
    except OSError:
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 18)
        except OSError:
            font = ImageFont.load_default()

    y = 20
    for line in lines:
        draw.text((30, y), line, fill=0, font=font)
        y += 28

    img.save(FIXTURE_DIR / filename)
    print(f"Generated: {FIXTURE_DIR / filename}")


def generate_mock_aadhaar():
    lines = [
        "Government of India",
        "UNIQUE IDENTIFICATION AUTHORITY OF INDIA",
        "AADHAAR",
        "",
        "Name: RAMESH KUMAR",
        "Date of Birth: 15/08/1985",
        "Gender: Male",
        "",
        "1234 5678 9012",
        "",
        "Enrollment No. 1234/12345/12345",
    ]
    _make_image(lines, "mock_aadhaar.png")


def generate_mock_income_certificate():
    lines = [
        "Income Certificate",
        "Government of Uttar Pradesh",
        "",
        "This is to certify that",
        "Name: SUNITA DEVI",
        "Date of Birth: 22/03/1990",
        "",
        "Annual Income: Rs. 85,000",
        "",
        "Issued by: District Magistrate",
    ]
    _make_image(lines, "mock_income_certificate.png")


def generate_mock_land_record():
    lines = [
        "LAND RECORD - KHATAUNI",
        "Revenue Department",
        "",
        "Khasra No: 245/B",
        "Survey Number: 1023",
        "Owner: MOHAN LAL",
        "Date of Birth: 10/01/1975",
        "",
        "Area: 2.5 Bigha",
        "Village: Rampur Khurd",
    ]
    _make_image(lines, "mock_land_record.png")


def generate_unrelated_image():
    """A plain white image with no document keywords — for negative test cases."""
    img = Image.new("L", (400, 300), color=200)
    draw = ImageDraw.Draw(img)
    draw.ellipse([100, 75, 300, 225], fill=150)  # grey circle — looks like a cat silhouette
    img.save(FIXTURE_DIR / "unrelated.png")
    print(f"Generated: {FIXTURE_DIR / 'unrelated.png'}")


if __name__ == "__main__":
    generate_mock_aadhaar()
    generate_mock_income_certificate()
    generate_mock_land_record()
    generate_unrelated_image()
    print("All fixtures generated.")

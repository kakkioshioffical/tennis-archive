"""Utility helpers and self-contained tests for phone number validation."""

import re
from typing import Any

PHONE_PATTERN: re.Pattern[str] = re.compile(r'\A1[3-9][0-9]{9}\Z')


def is_valid_phone(phone: str) -> bool:
    """Return True if ``phone`` is a valid mainland China mobile number.

    A valid number is an 11-digit string starting with ``1`` followed by a
    digit in the range ``3-9`` and then nine more digits. Non-string inputs
    are handled safely and always return ``False``.

    Args:
        phone: The value to validate.

    Returns:
        ``True`` if the input is a valid phone number string, else ``False``.
    """
    if not isinstance(phone, str):
        return False
    return PHONE_PATTERN.fullmatch(phone) is not None


def run_tests() -> None:
    """Run assertion-based tests for :func:`is_valid_phone`."""
    valid_numbers = [
        '13800138000',
        '15912345678',
        '18688889999',
        '19900001111',
    ]
    invalid_inputs: list[Any] = [
        '10012345678',      # second digit out of range
        '11112345678',      # second digit out of range
        '12345678901',      # second digit out of range
        '1380013800',       # 10 digits
        '138001380001',     # 12 digits
        '',                 # empty string
        '138-0013-8000',    # contains hyphens
        '1380013800a',      # contains a letter
        ' 13800138000',     # leading space
        '13800138000 ',     # trailing space
        '13800138000\n',    # trailing newline (regression)
        '1380013800０',     # full-width digit (regression)
        None,               # None input
        13800138000,        # integer input
    ]

    for number in valid_numbers:
        assert is_valid_phone(number) is True, f'expected valid: {number!r}'

    for value in invalid_inputs:
        assert is_valid_phone(value) is False, f'expected invalid: {value!r}'

    total = len(valid_numbers) + len(invalid_inputs)
    print(
        f'验收通过：{len(valid_numbers)} 个合法号码与 '
        f'{len(invalid_inputs)} 个非法输入，共 {total} 项断言全部通过。'
    )


if __name__ == '__main__':
    run_tests()

import re

import config

COMMAND_PATTERN = re.compile(
    r"^(driveForwardInSeconds|driveBackwardsInSeconds|"
    r"turnLeftInSeconds|turnRightInSeconds)\((\d+(?:\.\d+)?)\);$"
)


def validate_program(code):
    """Return an error message if the program breaks the limits, else None."""
    lines = [line.strip() for line in code.splitlines() if line.strip()]

    if len(lines) > config.MAX_BLOCKS:
        return f"Too many blocks (maximum is {config.MAX_BLOCKS})"

    for line in lines:
        match = COMMAND_PATTERN.match(line)

        if not match:
            return "Invalid code"

        seconds = float(match.group(2))

        if not config.MIN_SECONDS <= seconds <= config.MAX_SECONDS:
            return (
                f"Seconds must be between "
                f"{config.MIN_SECONDS} and {config.MAX_SECONDS}"
            )

    return None

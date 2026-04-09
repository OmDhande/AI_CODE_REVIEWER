def calculate_quality_score(analysis, complexity):
    """
    Calculate code quality score (0-100)
    """
    score = 100

    # Penalties
    score -= analysis["loops"] * 2
    score -= analysis["conditionals"] * 2
    score -= complexity * 3

    # Bonuses
    if analysis["num_functions"] <= 2:
        score += 5

    # Clamp to 0-100
    return max(0, min(100, score))

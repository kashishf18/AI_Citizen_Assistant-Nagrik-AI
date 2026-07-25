def rewrite_query(query: str, history: list = None) -> str:
    """
    Rewrite the query to be fully context-independent for optimal
    retrieval from the vector store. Expands with category keywords.
    """
    from app.rag.retriever import _tokenize
    
    query_lower = query.lower()
    
    # Expand based on known categories
    category_keywords = {
        "agriculture": ["farmer", "farming", "crop", "agriculture", "land", "kisan", "खेती", "किसान", "fasal", "फसल"],
        "education": ["student", "study", "education", "school", "college", "scholarship", "पढ़ाई", "छात्र", "matric"],
        "health": ["health", "hospital", "medical", "treatment", "ill", "disease", "अस्पताल", "बीमारी", "delivery", "pregnant", "janani"],
        "housing": ["house", "housing", "home", "building", "gramin", "awas", "घर", "आवास", "awas"],
        "women": ["girl", "daughter", "women", "female", "sukanya", "बेटी", "महिला", "samriddhi", "sukanya"],
        "employment": ["business", "loan", "mudra", "entrepreneur", "startup", "ऋण", "लोन", "व्यापार", "self-employed"],
        "disability": ["disability", "disabled", "handicap", "wheelchair", "udid", "विकलांग", "दिव्यांग", "nhfdc"],
        "pension": ["pension", "retire", "retired", "old age", "senior", "pensioner", "पेंशन", "बुजुर्ग", "वृद्धावस्था"],
    }
    
    matched_categories = []
    for cat, keywords in category_keywords.items():
        if any(kw in query_lower for kw in keywords):
            matched_categories.append(cat)
            
    expanded_query = query
    for cat in matched_categories:
        expanded_query += " " + " ".join(category_keywords[cat])
        
    return expanded_query

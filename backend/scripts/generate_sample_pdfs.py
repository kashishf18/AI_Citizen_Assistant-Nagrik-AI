import os
from fpdf import FPDF

def create_pdf(filename: str, title: str, content: str):
    pdf = FPDF()
    pdf.add_page()
    
    # We use a built-in font for simplicity, though it may not support all Unicode.
    # Since we are mocking, we will stick to English text.
    pdf.set_font("Arial", 'B', 16)
    pdf.cell(0, 10, title, ln=True, align='C')
    pdf.ln(10)
    
    pdf.set_font("Arial", '', 12)
    pdf.multi_cell(0, 10, content)
    
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    pdf.output(filename)
    print(f"Created {filename}")

if __name__ == "__main__":
    base_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data", "raw_pdfs")
    
    pm_kisan_content = """
    Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) Guidelines
    
    1. Introduction
    The PM-KISAN scheme aims to supplement the financial needs of landholding farmers. 
    Under the scheme, a financial benefit of Rs. 6000/- per year is transferred in three 
    equal installments of Rs. 2000/- every four months into the bank accounts of farmers' families.
    
    2. Eligibility
    All landholding farmers' families, which have cultivable landholding in their names 
    are eligible to receive benefit under the scheme.
    
    3. Required Documents
    - Aadhaar Card
    - Land Ownership documents
    - Bank Account details
    - Active Mobile Number
    """
    
    ayushman_content = """
    Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (PM-JAY)
    
    1. Overview
    PM-JAY is the world's largest health insurance/assurance scheme fully financed by the government.
    It provides a cover of Rs. 5 lakhs per family per year for secondary and tertiary care hospitalization.
    
    2. Eligibility
    The eligibility is based on the Socio-Economic Caste Census (SECC) 2011 database.
    It covers the poorest and most vulnerable population.
    
    3. Required Documents
    - Aadhaar Card or Ration Card
    - PM-JAY Golden Card (if already registered)
    - Family composition certificate
    """
    
    scholarship_content = """
    Post Matric Scholarship Scheme for SC/ST Students
    
    1. Objective
    The objective of the scheme is to provide financial assistance to the Scheduled Caste and 
    Scheduled Tribe students studying at post matriculation or post-secondary stage to enable them 
    to complete their education.
    
    2. Eligibility
    - Scholarships will be paid to the students whose parents/guardians' income from all sources does not exceed Rs. 2,50,000/- per annum.
    - The student must belong to SC or ST category.
    
    3. Required Documents
    - Caste Certificate
    - Income Certificate
    - Previous Year Marksheet
    - Aadhaar Card
    - Bank Account Passbook
    """
    
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-PM-KISAN.pdf"), "PM-KISAN Guidelines", pm_kisan_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-Ayushman-Bharat.pdf"), "Ayushman Bharat PM-JAY", ayushman_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-Post-Matric-Scholarship.pdf"), "Post Matric Scholarship", scholarship_content)

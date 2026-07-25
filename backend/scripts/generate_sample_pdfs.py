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
    - Land Ownership documents (Land record/Khasra/Khatauni)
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
    It covers the poorest and most vulnerable population, with a proxy income ceiling of Rs. 2.5 lakh/year.
    
    3. Required Documents
    - Aadhaar Card
    - Ration Card
    - PM-JAY Golden Card (if already registered)
    - Family composition certificate
    """
    
    scholarship_content = """
    Post Matric Scholarship Scheme for SC/ST/OBC Students
    
    1. Objective
    The objective of the scheme is to provide financial assistance to the Scheduled Caste, 
    Scheduled Tribe, and OBC students studying at post matriculation or post-secondary stage to enable them 
    to complete their education.
    
    2. Eligibility
    - Scholarships will be paid to the students whose parents/guardians' income from all sources does not exceed Rs. 2,50,000/- per annum.
    - The student must belong to SC, ST, or OBC category.
    - The student must be enrolled in a post-matriculation or post-secondary course.
    
    3. Required Documents
    - Caste Certificate
    - Income Certificate
    - Previous Year Marksheet
    - Aadhaar Card
    - Bank Account Passbook
    """

    pm_fasal_bima_content = """
    Pradhan Mantri Fasal Bima Yojana (PMFBY) Guidelines
    
    1. Overview
    PMFBY is a crop insurance scheme that provides comprehensive insurance cover against failure of the crop,
    helping in stabilizing the income of the farmers.
    
    2. Eligibility
    All farmers including sharecroppers and tenant farmers growing notified crops in the notified areas
    are eligible for coverage. Must own or lease agricultural land.
    
    3. Required Documents
    - Aadhaar Card
    - Land Record (Khasra / Khatauni) or Land Lease Agreement
    - Bank Passbook / Account Details
    - Sowing Certificate
    """

    janani_suraksha_content = """
    Janani Suraksha Yojana (JSY) Guidelines
    
    1. Overview
    Janani Suraksha Yojana is a safe motherhood intervention under the National Health Mission.
    It aims to reduce maternal and neonatal mortality by promoting institutional delivery among poor pregnant women.
    
    2. Eligibility
    The scheme is eligible for all pregnant women delivery in government health centres and general wards of private empanelled hospitals.
    Cash assistance of Rs. 1400 (rural) or Rs. 700 (urban) is directly transferred.
    
    3. Required Documents
    - Aadhaar Card
    - Ration Card (BPL card)
    - JSY Card or ANC card
    - Bank Passbook / Account details
    """

    pre_matric_scholarship_content = """
    Pre-Matric Scholarship Scheme for SC/ST Students
    
    1. Objective
    To support parents of Scheduled Caste and Scheduled Tribe children for education of their wards studying
    in classes IX and X, so that the incidence of drop-out is minimized.
    
    2. Eligibility
    - Student must be studying in Class 9 or 10 in a government or recognized school.
    - Parents/guardians' annual income must not exceed Rs. 2,50,000/-.
    - Must belong to SC or ST category.
    
    3. Required Documents
    - Caste Certificate
    - Income Certificate
    - Aadhaar Card
    - School ID card
    - Bank account details
    """

    pm_awas_gramin_content = """
    Pradhan Mantri Awas Yojana - Gramin (PMAY-G) Guidelines
    
    1. Overview
    PMAY-G aims to provide a pucca house, with basic amenities, to all houseless householders and those households
    living in dilapidated and kutcha houses in rural areas.
    
    2. Eligibility
    - Eligible families are selected based on housing deprivation parameters in SECC 2011.
    - Typically covers BPL families in rural areas.
    - Financial assistance of Rs. 1.20 lakh in plains and Rs. 1.30 lakh in hilly/difficult areas.
    
    3. Required Documents
    - Aadhaar Card
    - Ration Card / BPL Certificate
    - Job Card (MGNREGA)
    - Bank Passbook
    """

    sukanya_samriddhi_content = """
    Sukanya Samriddhi Yojana (SSY) Guidelines
    
    1. Overview
    Sukanya Samriddhi Account is a girl child prosperity scheme. It offers high interest rates (8.2% p.a.)
    and tax benefits under Section 80C to encourage parents to build a fund for education and marriage of their girl child.
    
    2. Eligibility
    - The account can be opened by the natural or legal guardian in the name of a girl child.
    - The girl child must be under the age of 10 years at the time of account opening.
    - Maximum of two accounts per family (one for each girl child).
    
    3. Required Documents
    - Birth Certificate of the girl child
    - Aadhaar Card / ID proof of guardian
    - Bank Passbook or account details
    """

    pm_mudra_content = """
    Pradhan Mantri MUDRA Yojana (PMMY) Guidelines
    
    1. Overview
    PMMY provides collateral-free loans up to Rs. 10 Lakh to non-corporate, non-farm small/micro enterprises.
    Loans are classified into Shishu (up to Rs. 50,000), Kishore (Rs. 50,001 to Rs. 5 Lakh), and Tarun (Rs. 5 Lakh to Rs. 10 Lakh).
    
    2. Eligibility
    Any Indian citizen who has a business plan for a non-farm sector income generating activity such as partnership,
    proprietary concern, or small manufacturing/service sector unit is eligible to apply.
    
    3. Required Documents
    - Aadhaar Card
    - PAN Card
    - Business Address Proof & Registration Certificate
    - Bank Passbook or statement for the last 6 months
    """

    nhfdc_disability_content = """
    National Handicapped Finance and Development Corporation (NHFDC) Disability Loan Guidelines
    
    1. Overview
    NHFDC provides concessional credit/loans to Persons with Disabilities (PwDs) for starting self-employment ventures,
    acquiring professional/technical education, or purchasing assistive devices.
    
    2. Eligibility
    - Any Indian citizen with 40% or more benchmark disability.
    - Age must be 18 years or above.
    - Annual family income must not exceed Rs. 3,00,000/-.
    
    3. Required Documents
    - Disability Certificate (UDID Card or disability certificate showing 40%+ disability)
    - Income Certificate
    - Aadhaar Card
    - Bank Passbook
    """

    create_pdf(os.path.join(base_dir, "PLACEHOLDER-PM-KISAN.pdf"), "PM-KISAN Guidelines", pm_kisan_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-Ayushman-Bharat.pdf"), "Ayushman Bharat PM-JAY", ayushman_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-Post-Matric-Scholarship.pdf"), "Post Matric Scholarship", scholarship_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-PM-FASAL-BIMA.pdf"), "PM Fasal Bima Yojana", pm_fasal_bima_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-JANANI-SURAKSHA.pdf"), "Janani Suraksha Yojana", janani_suraksha_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-Pre-Matric-Scholarship.pdf"), "Pre-Matric Scholarship (SC/ST)", pre_matric_scholarship_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-PM-AWAS-GRAMIN.pdf"), "PM Awas Yojana - Gramin", pm_awas_gramin_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-SUKANYA-SAMRIDDHI.pdf"), "Sukanya Samriddhi Yojana", sukanya_samriddhi_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-PM-MUDRA.pdf"), "PM MUDRA Yojana", pm_mudra_content)
    create_pdf(os.path.join(base_dir, "PLACEHOLDER-NHFDC-DISABILITY.pdf"), "NHFDC Disability Loan", nhfdc_disability_content)

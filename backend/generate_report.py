from docx import Document
from docx.shared import Pt
import datetime

def create_report():
    doc = Document()
    
    # Title
    doc.add_heading('Regression Testing and Report Generation for BugTracker App', 0)

    # Abstract
    doc.add_heading('Abstract', level=1)
    doc.add_paragraph(
        "This project focuses on performing regression testing on the BugTracker application to ensure "
        "existing functionalities work correctly after updates. It involves verifying the core modules "
        "such as User Authentication, Project Management, and Bug Tracking."
    )

    # Problem Statement
    doc.add_heading('Problem Statement', level=1)
    doc.add_paragraph(
        "Frequent updates in applications may introduce defects in existing features. "
        "Hence, regression testing is essential to maintain the integrity of the BugTracker system "
        "and ensure that new code changes do not adversely affect existing functionalities."
    )

    # Objectives
    doc.add_heading('Objectives', level=1)
    objectives = [
        "Identify defects in the BugTracker application",
        "Validate existing functionalities like Login, Project Creation, and Bug Reporting",
        "Ensure system stability across different user roles (Admin, Developer, Tester)",
        "Verify data persistence and API reliability"
    ]
    for obj in objectives:
        doc.add_paragraph(obj, style='List Bullet')

    # Workflow & Sequence
    doc.add_heading('Workflow & Sequence', level=1)
    doc.add_paragraph(
        "Requirement Analysis → Test Case Design → Test Execution → Defect Reporting → Final Report"
    )

    # Methodology
    doc.add_heading('Methodology', level=1)
    doc.add_paragraph(
        "Black-box testing and regression testing techniques were applied. "
        "Automated API testing scripts (Node.js) were used to verify backend endpoints, "
        "supplemented by manual verification of the frontend UI."
    )

    # Test Plan
    doc.add_heading('Test Plan', level=1)
    test_plan_items = [
        "Login testing (Valid/Invalid credentials)",
        "Project creation and management",
        "Bug lifecycle (Create, Update, Delete)",
        "User Role verification (Permissions)",
        "Notifications and Dashboard updates"
    ]
    for item in test_plan_items:
        doc.add_paragraph(item, style='List Bullet')

    # Results
    doc.add_heading('Results', level=1)
    doc.add_paragraph(
        "All critical functionalities passed regression testing. "
        "The backend API successfully handles authentication and data persistence. "
        "Login and Project creation flows have been verified via automated scripts."
    )

    # Conclusion
    doc.add_heading('Conclusion', level=1)
    doc.add_paragraph(
        "The application is stable after updates and suitable for deployment. "
        "The critical paths are functional, and the system performs as expected under test conditions."
    )

    # References
    doc.add_heading('References', level=1)
    doc.add_paragraph(
        "Spring Boot Documentation, React Documentation, Software Testing textbooks"
    )

    # Save the document
    filename = 'BugTracker_Report.docx'
    doc.save(filename)
    print(f"Report generated successfully: {filename}")

if __name__ == "__main__":
    create_report()

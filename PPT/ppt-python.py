from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN

def create_presentation():
    prs = Presentation()
    
    # Slide content structure
    slides_content = [
        {
            "title": "The Rising Cost of Mobile Phones: Challenges and Solutions",
            "content": "Understanding the Impact of Escalating Smartphone Prices\n\n[Your Name/Team Name]\nNovember 2026",
            "layout": 0  # Title Slide
        },
        {
            "title": "Introduction",
            "content": "• Overview of smartphone market growth (2015-2026)\n• Average price increase trends globally and regionally\n• Key question: Why are smartphones becoming increasingly expensive?\n• Presentation objectives",
            "layout": 1
        },
        {
            "title": "Current Market Landscape",
            "content": "• Global smartphone market statistics (2024-2026)\n• Price segmentation: Budget, Mid-range, Premium, Ultra-premium\n• Regional price variations (India, US, Europe, Asia)\n• Top manufacturers and their pricing strategies",
            "layout": 1
        },
        {
            "title": "Major Issues & Concerns",
            "content": "Consumer-Level Issues:\n• Affordability crisis for average consumers\n• Digital divide widening\n• Forced upgrade cycles due to planned obsolescence\n• Financial burden on students and low-income groups",
            "layout": 1
        },
        {
            "title": "Economic Implications",
            "content": "• Inflation impact on electronics sector\n• Supply chain disruptions (chip shortages, raw materials)\n• Currency fluctuations affecting import costs\n• Taxation policies and duties (especially in countries like India)",
            "layout": 1
        },
        {
            "title": "Technological Factors Driving Costs",
            "content": "• Advanced components: 5G chips, AI processors, premium displays\n• R&D investments in new features\n• Camera technology advancements\n• Battery and charging innovations\n• Build quality and materials (glass, titanium, ceramics)",
            "layout": 1
        },
        {
            "title": "Marketing & Branding Influence",
            "content": "• Premium positioning strategies\n• Brand value and status symbol marketing\n• Limited edition and exclusive releases\n• Celebrity endorsements and influencer partnerships\n• Psychological pricing tactics",
            "layout": 1
        },
        {
            "title": "Consequences for Consumers",
            "content": "Short-term:\n• Delayed upgrades or extended device usage\n• Shift to refurbished/second-hand markets\n• Increased EMI dependency and debt\n\nLong-term:\n• Reduced consumer purchasing power\n• Market saturation in premium segments\n• Consumer dissatisfaction and brand switching",
            "layout": 1
        },
        {
            "title": "Environmental & Social Impact",
            "content": "• E-waste generation from frequent replacements\n• Resource depletion (rare earth minerals)\n• Ethical concerns in manufacturing\n• Carbon footprint of production and distribution",
            "layout": 1
        },
        {
            "title": "Case Study - Indian Market",
            "content": "• GST impact on smartphone prices (18%+)\n• Import duties on components\n• Local manufacturing initiatives (Make in India)\n• Price sensitivity in Indian consumer behavior\n• Comparison: India vs. global pricing",
            "layout": 1
        },
        {
            "title": "Stakeholder Analysis",
            "content": "• Consumers: Seeking value for money\n• Manufacturers: Balancing innovation and profitability\n• Retailers: Margin pressures\n• Governments: Revenue vs. accessibility\n• Investors: Growth expectations",
            "layout": 1
        },
        {
            "title": "Proposed Solutions - Policy Level",
            "content": "1. Tax Reforms:\n   • Reduced GST/VAT on essential smartphones\n   • Incentives for local manufacturing\n\n2. Regulatory Measures:\n   • Right to Repair legislation\n   • Mandatory software support periods\n   • Anti-monopoly enforcement",
            "layout": 1
        },
        {
            "title": "Proposed Solutions - Industry Level",
            "content": "1. Manufacturer Responsibilities:\n   • Modular design for easier repairs\n   • Extended warranty and support\n   • Transparent pricing breakdowns\n\n2. Innovation in Business Models:\n   • Subscription-based phone services\n   • Trade-in programs enhancement\n   • Device-as-a-service offerings",
            "layout": 1
        },
        {
            "title": "Proposed Solutions - Consumer Level",
            "content": "1. Smart Purchasing Decisions:\n   • Buy during sales/festive seasons\n   • Consider previous generation models\n   • Explore certified refurbished options\n\n2. Device Longevity:\n   • Proper maintenance and care\n   • Use protective accessories\n   • Software optimization",
            "layout": 1
        },
        {
            "title": "Alternative Approaches",
            "content": "• Community sharing programs\n• Rental/leasing models expansion\n• Open-source hardware initiatives\n• Collaborative consumption platforms\n• Government subsidy programs for students/low-income",
            "layout": 1
        },
        {
            "title": "Future Outlook",
            "content": "• Predictions for 2027-2030\n• Emerging technologies that may reduce costs\n• Market consolidation trends\n• Sustainability-driven pricing models\n• Role of AI in optimizing production costs",
            "layout": 1
        },
        {
            "title": "Comparative Analysis",
            "content": "Factor | 2020 | 2024 | 2026 (Projected)\nAvg. Flagship Price | $800 | $1,100 | $1,300+\nBudget Phone Quality | Basic | Improved | Competitive\nRepair Costs | Moderate | High | Very High\nUpgrade Cycle | 2 years | 3 years | 3-4 years",
            "layout": 1
        },
        {
            "title": "Key Recommendations",
            "content": "For Governments:\n• Implement balanced taxation policies\n• Support local manufacturing ecosystems\n\nFor Manufacturers:\n• Focus on sustainable pricing\n• Prioritize longevity over frequent releases\n\nFor Consumers:\n• Make informed purchasing decisions\n• Advocate for right to repair",
            "layout": 1
        },
        {
            "title": "Conclusion",
            "content": "• Rising smartphone prices are multi-faceted issue\n• Requires collaborative solutions from all stakeholders\n• Balance between innovation and accessibility is crucial\n• Sustainable practices can benefit both industry and consumers\n• Call to action: Demand transparency and fairness",
            "layout": 1
        },
        {
            "title": "Q&A / Discussion",
            "content": "• Open floor for questions\n• Contact information\n• References and sources\n• Thank you",
            "layout": 1
        }
    ]
    
    for slide_data in slides_content:
        layout = prs.slide_layouts[slide_data["layout"]]
        slide = prs.slides.add_slide(layout)
        
        # Set title
        if slide.shapes.title:
            slide.shapes.title.text = slide_data["title"]
            
        # Set content
        if len(slide.placeholders) > 1:
            body = slide.placeholders[1]
            tf = body.text_frame
            tf.word_wrap = True
            
            for line in slide_data["content"].split('\n'):
                p = tf.add_paragraph()
                p.text = line
                p.font.size = Pt(18)
                if line.startswith('•') or line.startswith('-'):
                    p.level = 0
                elif line.startswith('   '):
                    p.level = 1
    
    prs.save('Mobile_Phone_High_Prices_Presentation.pptx')
    print("✅ Presentation saved successfully as 'Mobile_Phone_High_Prices_Presentation.pptx'")

if __name__ == "__main__":
    create_presentation()
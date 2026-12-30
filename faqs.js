// WorkZone FAQs (source: workzonespaces.com, checked 19 Dec 2026)
// ORDER MATTERS: getReply() returns the FIRST match,
// so specific FAQs come before general ones.
// Lines marked "CONFIRM" had unclear or conflicting info on the website.
// Check them with the Sales Manager before going live.

const faqs = [
  {
    "id": "greeting",
    "keywords": ["hi", "hello", "hey", "salam", "assalam", "aoa", "good morning", "good evening"],
    "answer": "Hello and welcome to WorkZone! 👋 I can help you with our workspaces, prices, branch locations, timings and bookings. What would you like to know?"
  },
  {
    "id": "meeting_room",
    "keywords": ["meeting room", "conference", "boardroom", "board room", "interview room", "meeting"],
    "answer": "Our meeting rooms are Rs 2,500 per hour and seat up to 8 people. They include high-speed Wi-Fi, LED screens, whiteboards, video conferencing tools, unlimited coffee and ergonomic furniture, with 24/7 access. Private offices and meeting rooms are best booked in advance. To book, call +92 324 3437926, email sales@workzonespaces.com or visit https://workzonespaces.com/meeting-rooms/"
  },
  {
    "id": "virtual_office",
    "keywords": ["virtual office", "business address", "registered address", "mail handling", "call handling", "virtual"],
    "answer": "Our Virtual Office is Rs 7,000 per month. It gives you a registered business address in Islamabad, mail handling, call handling and access to meeting rooms. Details: https://workzonespaces.com/virtual-office/ or call +92 324 3437926."
  },
  {
    "id": "private_office",
    "keywords": ["private office", "private room", "cabin", "team office", "office for team", "private"],
    "answer": "Our Private Office is Rs 25,000 per month. It includes a fully furnished space with ergonomic furniture, high-speed Wi-Fi, air conditioning, unlimited coffee and 24/7 access. We recommend booking private offices in advance. Details: https://workzonespaces.com/private-office/"
  },
  {
    "id": "daily_pass",
    "keywords": ["daily", "dailys", "day pass", "one day", "per day", "for a day", "few hours", "short term"],
    "answer": "Our Daily plan is Rs 3,000 per person per day, with no long-term commitment. You can use a fully furnished space with ergonomic seating, high-speed Wi-Fi, air conditioning and unlimited coffee. Details: https://workzonespaces.com/dailys/"
  },
  {
    "id": "shared_space",
    "keywords": ["dedicated desk", "shared space", "shared office", "coworking desk", "desk", "seat", "workstation"],
    "answer": "Our Shared Space is Rs 20,000 per month per person, with high-speed Wi-Fi, ergonomic workstations, air conditioning, unlimited coffee and 24/7 access. Coworking areas are first-come, first-served. Details: https://workzonespaces.com/dedicated-desk/"
  },
  {
    "id": "pricing",
    "keywords": ["price", "prices", "pricing", "rate", "rates", "cost", "charges", "fee", "fees", "package", "packages", "plan", "plans", "kitne", "kitna", "kitni"],
    "answer": "Our plans:\n• Private Office: Rs 25,000 / month\n• Shared Space: Rs 20,000 / month\n• Virtual Office: Rs 7,000 / month\n• Meeting Room: Rs 2,500 / hour (up to 8 people)\n• Daily: Rs 3,000 / person / day\nAll workspace plans include high-speed Wi-Fi, unlimited coffee, air conditioning and 24/7 access. Call +92 324 3437926 for details."
  },
    {
    "id": "branch_blue_area",
    "keywords": ["blue area", "feroze center", "feroze centre", "fazl e haq", "fazle haq"],
    "answer": "WorkZone Blue Area: 5th Floor, Feroze Center, Main Fazle Haq Road, Blue Area, Islamabad.\n📍 Google Maps: https://www.google.com/maps/search/?api=1&query=Feroze+Center+Fazle+Haq+Road+Blue+Area+Islamabad"
  },
  {
    "id": "branch_e11",
    "keywords": ["e-11", "e11", "e 11", "ik tower", "mpchs"],
    "answer": "WorkZone E-11: Lower Basement, IK Tower, Street 36, MPCHS Markaz, E-11/3, Islamabad.\n📍 Google Maps: https://www.google.com/maps/search/?api=1&query=IK+Tower+Street+36+MPCHS+Markaz+E-11%2F3+Islamabad"
  },
  {
    "id": "branch_g11",
    "keywords": ["g-11", "g11", "g 11", "silver city"],
    "answer": "WorkZone G-11: Office 26, 3rd Floor, Silver City Plaza, Markaz G-11, Islamabad.\n📍 Google Maps: https://www.google.com/maps/search/?api=1&query=Silver+City+Plaza+Markaz+G-11+Islamabad"
  },
  {
    "id": "branch_gulberg",
    "keywords": ["gulberg", "gulberg greens", "tower 81", "civic center"],
    "answer": "WorkZone Gulberg Greens: 4th Floor, Tower 81, Executive Block, Civic Center, Gulberg Greens, Islamabad.\n📍 Google Maps: https://www.google.com/maps/search/?api=1&query=Tower+81+Executive+Block+Civic+Center+Gulberg+Greens+Islamabad"
  },
  {
    "id": "locations",
    "keywords": ["location", "locations", "branch", "branches", "address", "where", "kahan", "kidhar", "near me", "islamabad"],
    "answer": "WorkZone has 4 branches in Islamabad:\n\n• Blue Area: 5th Floor, Feroze Center, Main Fazle Haq Road\n📍 https://www.google.com/maps/search/?api=1&query=Feroze+Center+Fazle+Haq+Road+Blue+Area+Islamabad\n\n• E-11: Lower Basement, IK Tower, Street 36, MPCHS Markaz, E-11/3\n📍 https://www.google.com/maps/search/?api=1&query=IK+Tower+Street+36+MPCHS+Markaz+E-11%2F3+Islamabad\n\n• G-11: Office 26, 3rd Floor, Silver City Plaza, Markaz G-11\n📍 https://www.google.com/maps/search/?api=1&query=Silver+City+Plaza+Markaz+G-11+Islamabad\n\n• Gulberg Greens: 4th Floor, Tower 81, Executive Block, Civic Center\n📍 https://www.google.com/maps/search/?api=1&query=Tower+81+Executive+Block+Civic+Center+Gulberg+Greens+Islamabad\n\nWhich branch suits you best?"
  },
  {
    "id": "timings",
    "keywords": ["timing", "timings", "hours", "open", "close", "closing", "24/7", "24 hours", "time", "waqt", "weekend", "sunday"],
    "answer": "Members have 24/7 access to WorkZone. Our staff support is available from 9:00 AM to 6:00 PM, Monday to Friday."
  },
  {
    "id": "parking",
    "keywords": ["parking", "park", "car", "bike"],
    "answer": "On-site parking is available for members and guests. Extra charges may apply depending on your plan."
  },
  {
    "id": "events",
    "keywords": ["event", "events", "workshop", "seminar", "networking", "training", "gathering"],
    "answer": "Yes, WorkZone has event spaces for workshops, seminars, networking and private gatherings. Members also get discounted meeting room and event rates. Please contact our team for event pricing: +92 324 3437926 or sales@workzonespaces.com."
  },
  {
    "id": "amenities",
    "keywords": ["amenities", "facilities", "facility", "wifi", "wi-fi", "internet", "coffee", "tea", "snacks", "ac", "air conditioning", "phone booth", "lounge", "printing"],
    "answer": "WorkZone amenities include high-speed Wi-Fi, ergonomic workstations, air conditioning, unlimited coffee and snacks, lounge areas, private soundproof phone booths, meeting rooms, printing services, on-site parking and 24/7 access, in a green environment with natural elements."
  },
  {
    "id": "booking",
    "keywords": ["book", "booking", "reserve", "reservation", "visit", "tour", "join", "membership", "member", "sign up", "register"],
    "answer": "We'd love to have you! To book a space or schedule a visit, call +92 324 3437926, email sales@workzonespaces.com, or fill the form at https://workzonespaces.com/contact-us/. Private offices and meeting rooms are best booked in advance."
  },
  {
    "id": "booking",
    "keywords": ["book", "booking", "reserve", "reservation", "visit", "tour", "join", "membership", "member", "sign up", "register"],
    "answer": "We'd love to have you! To book a space or schedule a visit, call +92 324 3437926, email sales@workzonespaces.com, or fill the form at https://workzonespaces.com/contact-us/. Private offices and meeting rooms are best booked in advance."
  },
  {
    "id": "client_payments",
    "keywords": ["payment", "pay", "invoice", "bill", "billing", "bank account", "account number", "receipt", "late fine", "fine", "due date"],
    "answer": "For existing clients: invoices are issued on the 1st and 15th of each month and emailed to you, with a maximum 7-day relaxation period (pay by the 7th or the 21st). Bank account details are on your invoice, or ask your Branch Manager. After paying, please share the receipt with your Branch Manager on WhatsApp or as a reply to the invoice email. A late fine of PKR 500 per day applies from the 8th / 22nd."
  },
  {
    "id": "contact",
    "keywords": ["contact", "phone", "number", "call", "email", "mail", "whatsapp", "talk", "sales", "human", "agent", "manager"],
    "answer": "You can reach WorkZone at:\n📞 +92 324 3437926\n✉️ sales@workzonespaces.com\n🌐 https://workzonespaces.com/contact-us/\nOur team is available 9:00 AM to 6:00 PM, Monday to Friday."
  },
  {
    "id": "landlords",
    "keywords": ["landlord", "landlords", "my building", "my property", "partner", "partnership", "list my space"],
    "answer": "Are you a property owner? WorkZone partners with landlords. Please see https://workzonespaces.com/for/ or contact us at +92 324 3437926."
  },
  {
    "id": "social_media",
    "keywords": ["instagram", "facebook", "linkedin", "social", "insta"],
    "answer": "Follow WorkZone on Instagram (@workzonepk), LinkedIn (workzonecowork) and Facebook for updates, events and community news."
  },
  {
    "id": "about",
    "keywords": ["about", "what is workzone", "who are you", "coworking", "co-working", "workzone"],
    "answer": "WorkZone is a flexible coworking space provider in Islamabad, with 4 branches (Blue Area, E-11, G-11 and Gulberg Greens). We offer private offices, shared desks, virtual offices, meeting rooms and daily passes for freelancers, startups and businesses, with a supportive community. Learn more: https://workzonespaces.com/about/"
  },
  {
    "id": "thanks",
    "keywords": ["thank", "thanks", "thank you", "shukriya", "jazakallah", "bye", "goodbye", "ok thanks"],
    "answer": "You're welcome! If you need anything else, just ask. Have a great day! 😊"
  }
]

export default faqs;
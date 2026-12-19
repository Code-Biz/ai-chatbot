// WorkZone FAQs (source: workzonespaces.com, checked 19 Dec 2026)
// ORDER MATTERS: getReply() returns the FIRST match,
// so specific FAQs come before general ones.
// Lines marked "CONFIRM" had unclear or conflicting info on the website.
// Check them with the Sales Manager before going live.

const faqs = [
  // ---------- Specific branches ----------
  {
    keywords: ["e-11", "e11", "e 11", "ik tower"],
    answer: "Our E-11 branch is at Lower Basement, IK Tower, Street 36, MPCHS Markaz, E-11/3, Islamabad. Would you like to book a visit?"
  },
  {
    keywords: ["g-11", "g11", "g 11", "silver city"],
    answer: "Our G-11 branch is at Office 26, 3rd Floor, Silver City Plaza, G-11 Markaz, Islamabad. Would you like to book a visit?"
  },
  {
    keywords: ["blue area", "feroze", "fazl", "fazal"],
    answer: "Our Blue Area branch is at 5th Floor, Feroze Center, Main Fazl-e-Haq Road, Blue Area, Islamabad. Would you like to book a visit?"
  },
  {
    keywords: ["gulberg", "tower 81", "civic center"],
    answer: "Our Gulberg Greens branch is at 4th Floor, Tower 81, Executive Block, Civic Center, Gulberg Greens, Islamabad. Would you like to book a visit?"
  },

  // ---------- Specific services ----------
  {
    keywords: ["meeting room", "conference", "boardroom", "board room"],
    answer: "Meeting rooms cost Rs 2,500 per hour and seat up to 8 people. They include high-speed internet, LED screens, whiteboards and video conferencing tools. Please book in advance. Which branch and time would you like?"
  },
  {
    keywords: ["day pass", "daily", "dailys", "one day", "per day", "few hours"],
    answer: "Our day pass is Rs 3,000 per person per day, with no contract. It includes a furnished workspace, high-speed Wi-Fi, unlimited coffee and access to shared amenities. Which branch would you like to visit?"
  },
  {
    keywords: ["virtual office", "business address", "registered address", "mail handling"],
    answer: "Our Virtual Office is Rs 7,000 per month. It gives you a professional business address, mail and call handling, and access to meeting rooms. Would you like to sign up?"
  },
  {
    keywords: ["private office", "private room", "own office", "cabin"],
    // CONFIRM: website shows Rs 25,000/month per person on this page, but Rs 20,000 for up to 8 people on the home page.
    answer: "Private offices start from Rs 25,000 per month per person. They are soundproofed, fully furnished, and include 24/7 access, high-speed Wi-Fi and unlimited coffee. How many people is it for?"
  },
  {
    keywords: ["dedicated desk", "fixed desk", "permanent desk", "own desk"],
    // CONFIRM: no clear price on the website (home page shows Rs 7,000).
    answer: "A dedicated desk gives you your own personal workstation with lockable storage, high-speed internet, 24/7 access and unlimited coffee. Please share your name and preferred branch, and our team will send you the latest pricing."
  },
  {
    keywords: ["shared space", "coworking", "co-working", "hot desk", "open desk"],
    // CONFIRM: website shows "Shared Space" at Rs 20,000/month per person.
    answer: "Shared coworking space is Rs 20,000 per month per person, on a first-come, first-served basis. It includes 24/7 access, high-speed Wi-Fi and unlimited coffee. Which branch suits you?"
  },
  {
    keywords: ["event", "workshop", "seminar", "host"],
    answer: "Yes, we host events and workshops on demand. Please share your event date, number of guests and preferred branch, and our team will send you pricing."
  },

  // ---------- Facilities ----------
  {
    keywords: ["parking", "car", "bike"],
    answer: "On-site parking is available. Extra charges may apply depending on the branch."
  },
  {
    keywords: ["wifi", "wi-fi", "internet", "speed"],
    answer: "All our branches have high-speed internet and Wi-Fi."
  },
  {
    keywords: ["coffee", "tea", "kitchen", "drinks"],
    answer: "Unlimited coffee is included for members at all branches."
  },
  {
    keywords: ["amenities", "facilities", "included", "features"],
    answer: "Our spaces include high-speed Wi-Fi, 24/7 access, air conditioning, unlimited coffee, ergonomic desks, a lounge, private phone booths, caretakers and on-site parking (extra charges may apply)."
  },
  {
    keywords: ["timing", "hours", "open", "close", "24/7", "24 hours"],
    answer: "Members have 24/7 access. Our staff are available Monday to Friday, 9:00 AM to 6:00 PM."
  },

  // ---------- Booking & contact ----------
  {
    keywords: ["book", "visit", "tour", "reserve", "advance"],
    answer: "Private offices and meeting rooms should be booked in advance, while coworking areas are first-come, first-served. Please share your name, preferred branch and date, and we'll arrange it for you."
  },
  {
    keywords: ["contact", "phone", "number", "call", "email"],
    answer: "You can call us at +92 324 3437926 or email sales@workzonespaces.com."
  },

  // ---------- General (keep these LAST) ----------
  {
    keywords: ["price", "pricing", "cost", "charges", "fee", "package", "plans", "how much"],
    answer: "Our plans: Day pass Rs 3,000/day, Meeting room Rs 2,500/hour, Virtual Office Rs 7,000/month, Shared space Rs 20,000/month, Private office from Rs 25,000/month. Which one would you like details on?"
  },
  {
    keywords: ["branch", "location", "address", "where", "located", "islamabad"],
    answer: "We have 4 branches in Islamabad: E-11, G-11, Blue Area and Gulberg Greens. Which one is closest to you?"
  },
  {
    keywords: ["hello", "salam", "assalam", "aoa", "good morning", "good evening", "hi"],
    answer: "Hello! Welcome to WorkZone. Ask me about our branches, prices, meeting rooms, day passes or virtual offices."
  }
];

export default faqs;
// Yelp reviews from Sam Syed's San Diego solar customers (2014–2022), supplied by
// the client. Only reviews that mention Sam by name are included. References to
// his former company, its staff, phone number and address have been removed so
// each review is about Sam; long reviews are trimmed (marked with "…").
// Order = strongest first.

export interface YelpReview {
  name: string;
  location: string;
  date: string;
  quote: string;
  /** Short pull-quote for cards that show a headline. */
  highlight: string;
}

/** The six shown on the Testimonials page; the rest appear on /testimonials/all. */
export const TOP_YELP = ["Paul K.", "Lili G.", "Jim L.", "James S.", "H. H.", "Ryan B."];

/** Total Yelp reviews for Sam's San Diego company at the time of writing. */
export const YELP_REVIEW_TOTAL = 62;

export const YELP_REVIEWS: YelpReview[] = [
  {
    name: "Paul K.",
    location: "Vista, CA",
    date: "Aug 2016",
    highlight: "Sam is an engineer — not a salesman — and this made a huge difference for us.",
    quote:
      "Sam put in a 48-panel solar system to handle the electricity needs of our home and pool. From the start, we could see that Sam operated with great integrity and was completely service-minded. Sam is an engineer — not a salesman — and this made a huge difference for us. He was able to talk about the technical aspects in a way we could understand. Sam supervised every step of the process. He was always available by phone for questions and clarifications, and he was able to incorporate every aspect of our special requests. We are so happy with the monthly savings. Months after installation, another solar company's representative came to our door, and when we told him what we had paid, he said his company \"couldn't touch Sam's price.\" We give Sam our highest recommendation.",
  },
  {
    name: "Lili G.",
    location: "San Diego, CA",
    date: "Nov 2015",
    highlight: "Even with overcast days and the reduced winter sun, my bill for the month is under $10!",
    quote:
      "Sam and his fantastic team came highly recommended by friends whose opinion I respect. They said, \"Look no further, Sam's your guy.\" I called Sam and was surprised when he answered his phone himself. Sam measured my roof space and analyzed my power usage over the past year so he could design a system that met my needs. He immediately put me at ease with his knowledge and experience. He teaches solar at two community colleges, and some of his install crew are former students, now solar professionals. He broke things down in a way I could understand, with none of the pushy sales tactics. He is clearly passionate about solar energy; it's more than just a job to him. Sam arranged and coordinated everything — the permits, the install, the electrical and inspections — flawlessly. I have completed my first billing cycle, and even with some overcast days and the reduced winter sun, my bill for the month is under $10! You will not be disappointed.",
  },
  {
    name: "Karen M.",
    location: "Poway, CA",
    date: "Jun 2014",
    highlight: "He is the personification of an ethical businessman combined with impressive knowledge.",
    quote:
      "Sam spent three hours with us surveying our property, assessing our needs with a detailed review of the last year's energy bills, and educating us on the science and engineering of solar power. He answered all questions thoroughly and impartially. He explained the limitations of a system like ours during a utility outage, and that our 100-amp electrical panel would need a costly upgrade to reach net-zero. We decided not to proceed at this time in view of the full and clear disclosure Sam gave us — but if we revisit solar, he is the person we will call. He is the personification of an ethical businessman combined with impressive knowledge. We strongly recommend him to anyone considering a solar installation.",
  },
  {
    name: "Jim L.",
    location: "San Diego, CA",
    date: "Jun 2021",
    highlight: "He not only remembered me six years later, but was very eager to help.",
    quote:
      "Sam installed solar on my house back in 2015, and the system has performed flawlessly ever since. When I first called for a quote at noon, he asked if 5:00 that same day would work — and he took the time to explain several technologies and price options, with all the pros and cons. The big installer I also contacted didn't call me back until my system was already running. Six years later I needed some special roof clips for an unrelated project and called Sam. He answered the phone in person (as always), not only remembered me but was eager to help, and refused to take any money for the clips. Unbelievable customer service long past the installation date.",
  },
  {
    name: "James S.",
    location: "Vista, CA",
    date: "Aug 2022",
    highlight: "This saved a tremendous amount of money. Sam absolutely goes above and beyond.",
    quote:
      "I got about six different solar quotes before we decided to work with Sam. He came to the house, took measurements and photos, checked our energy usage and past utility bills, and listened to our plans for EVs. Sam designed an affordable system that has worked flawlessly, and he personally supervised the install. Every other contractor added the cost to trench a new line for 200-amp service. Sam had the utility survey the existing wire, and it was already rated for 200 amps — just a new panel was needed. This saved a tremendous amount of money and shortened the project. Sam absolutely goes above and beyond with his service.",
  },
  {
    name: "H. H.",
    location: "Chula Vista, CA",
    date: "Aug 2015",
    highlight: "When the installation started, Sam was on my roof working alongside his team.",
    quote:
      "After interviewing five installers, some big players in San Diego County, I went with Sam for my 22-panel system. On the first visit he concisely explained how the system worked and exactly what he would do — the other companies only quoted a price. It was the best price on a per-kWh basis. Sam handled the plans, permits and net-metering paperwork and gave me an accurate timeline. When the installation started, Sam was on my roof working alongside his team, always hooked up to safety harnesses. When there was a disagreement with the city inspector over the breakers, Sam replaced all of them without charging me anything extra. I would highly recommend Sam Syed to anyone.",
  },
  {
    name: "Steven L.",
    location: "San Diego, CA",
    date: "Sep 2015",
    highlight: "Sam helped us save money by only buying the panels we needed to right-size our system.",
    quote:
      "Sam provided service well above our expectations. We went to three other big solar companies; they focused on sales pitches instead of answering our questions. Sam really knows the product and the industry. He went over the expected generation thoroughly — roof angle, orientation, climate — so our system was right-sized. After running our air conditioner all August and September, our meter shows we gave the utility more than we received. … Best of all, he helped us save money by only buying the panels we needed. I priced out the equipment at wholesale, and Sam's price was very reasonable. Sam was straightforward, thoughtful, flexible and extremely knowledgeable — and never sales-pitch centered.",
  },
  {
    name: "Thelma V.",
    location: "San Diego, CA",
    date: "Mar 2014",
    highlight: "Sam will be there to help us, as he is a dedicated professional who genuinely cares about his customers.",
    quote:
      "Sam personally met with us to explain the type of solar system that would best meet our needs — the design, the equipment, the cost and savings, and the permits and timelines — based on site visits to measure, check the roof and study the shading. Other businesses did not display the same level of integrity, competence or pricing. Sam constantly updated us during each phase and, even after the installation, has stayed in contact to make sure the system is working properly. The crew showed up when expected, cleaned up after themselves and explained what they were doing. Sam is a dedicated professional who genuinely cares about his customers.",
  },
  {
    name: "Ahmed S.",
    location: "San Diego, CA",
    date: "Jul 2015",
    highlight: "He is the sales person as well as the technical person, so he gives you the facts from the first visit.",
    quote:
      "From the first visit to the end of the project, Sam and his team were professional and courteous and delivered as promised. What is unique about Sam is that he is the sales person as well as the technical person, so he gives you the facts from the first visit — unlike companies where you sign a deal before any technical person gets on your roof, which can lead to surprises later. Sam examined the roof on his first visit and designed the system before we signed. His price was fair and lower than the other offers I had.",
  },
  {
    name: "Clive S.",
    location: "San Diego, CA",
    date: "Mar 2014",
    highlight: "If you want someone you can trust with your solar panels, Sam is the person to hire!",
    quote:
      "Sam is very knowledgeable about solar technologies and teaches others about them at schools. I called to see if he could remove some panels so our painters could repaint the house. Sam didn't hesitate, and he refused to charge me for the work. I have not seen any businessman so genuinely kind and generous even after the job is done. If you want someone you can trust with your solar panels, Sam is the person to hire! Highly recommended!",
  },
  {
    name: "Ryan B.",
    location: "Poway, CA",
    date: "Dec 2016",
    highlight: "From signing the contract to being connected to the grid took 33 days. Simply amazing.",
    quote:
      "I am 100% satisfied with Sam and his team and recommend them without reservation. When I called for a quote, Sam answered the call himself and was at my place within a few days. The consultation was clear and informative, and we quickly chose the right panels and inverter for my roughly 8 kW system. Sam's team handled everything flawlessly, including permits for the solar and a new main electrical panel. From signing the contract to being connected to the grid took 33 days. Simply amazing. All the workers — installers, project manager, electricians — are his own team; nothing is subcontracted. Thank you, Sam.",
  },
  {
    name: "Lon M.",
    location: "Poway, CA",
    date: "Nov 2021",
    highlight: "He educated us instead of selling us on solar.",
    quote:
      "Sam was a pleasure to work with. He educated us instead of selling us on solar. Of all the companies I got quotes from, Sam spent the most time explaining. I have referred him to several friends, and all are happy with their solar systems. Our system has been running for almost two years.",
  },
  {
    name: "Carl B.",
    location: "Carlsbad, CA",
    date: "Aug 2021",
    highlight: "I appreciated his matter-of-fact, no-pressure style.",
    quote:
      "We had a great experience from start to finish with Sam and his team. Sam is very knowledgeable about the systems he installs, and he made it easy to understand his price quote (which was very reasonable) and what to expect from the system. I appreciated his matter-of-fact, no-pressure style. Sam was always available to answer questions and stayed in constant touch. Our system was installed and activated quickly, with no issues, and it meets or exceeds my expectations. Highly recommended!",
  },
  {
    name: "John L.",
    location: "Crossville, TN",
    date: "Feb 2015",
    highlight: "Sam knows solar. He is an engineer and teaches solar at a local college.",
    quote:
      "I spoke with four solar companies. Sam was by far the most knowledgeable and answered every question I had. Because of my research I knew which panels and inverters I wanted, and unlike the other companies, Sam did not try to sell me something different. Sam and his crew are the nicest people you will ever meet, and Sam was there every day while the system was installed. The work was excellent and the price was less than the other companies. Sam knows solar. He is an engineer and teaches solar at a local college.",
  },
  {
    name: "Scott A.",
    location: "Franklin, TN",
    date: "Feb 2019",
    highlight: "He was hopeful he could fix it over the phone, even though that would mean no business for him.",
    quote:
      "Sam is THE MAN. I reached out about an issue with my SMA inverter, installed by another company that is no longer in business. He walked me through basic troubleshooting and was genuinely hopeful he could resolve it over the phone, even though that would mean no business for him. SMA replaced the unit under warranty, and I couldn't be happier to give Sam my business for the installation.",
  },
  {
    name: "Suzanne D.",
    location: "Encinitas, CA",
    date: "Jul 2019",
    highlight: "Installed in one day, approved the next, and interconnected on the third.",
    quote:
      "I just had an excellent experience having my solar system installed by Sam's team. They are extremely well organized, with a step-by-step process that moved quickly and efficiently. My 14-panel system was installed in one day and approved by the city the next day. I was commissioned by the utility two days later and interconnected on the third. Everyone, including Sam, the electrician, the office team, the system designer and the installers, was professional, knowledgeable and efficient.",
  },
  {
    name: "Jim S.",
    location: "San Diego, CA",
    date: "Jul 2015",
    highlight: "The price for the whole setup was much less than I thought it would be.",
    quote:
      "Great experience working with Sam to get the project done. He and his crew do great quality work. The price for the whole setup was much less than I thought it would be, and on top of that I got a big tax credit at the end of the year. I hung out with Sam and the crew during the installation, and everyone was friendly and loved their job. If you can, buy solar rather than lease it — and talk to Sam while you are researching solar companies.",
  },
  {
    name: "Joe R.",
    location: "San Diego, CA",
    date: "Dec 2014",
    highlight: "Call Sam if you want your system done right.",
    quote:
      "Sam and his team did a high-quality, clean install, on time and on budget. I could not be happier. Sam is an electrical engineer and a licensed PV installer. A true professional. Call Sam if you want your system done right.",
  },
  {
    name: "Minh N.",
    location: "San Diego, CA",
    date: "Dec 2018",
    highlight: "Now I don't have to pay high electric bills.",
    quote:
      "My friend had his solar system installed by Sam and recommended him to me. Sam came out, gave me an estimate and told me how many panels I needed, and a month later he had installed the whole system on my house. I am very happy with Sam and his team; they did an excellent job. Now I don't have to pay high electric bills. I would recommend anybody call Sam.",
  },
  {
    name: "L. & P. G.",
    location: "San Diego, CA",
    date: "Apr 2015",
    highlight: "Sam is honest, funny and very knowledgeable.",
    quote:
      "My husband and I used Sam and were very happy with the results. Sam is now working with my daughter and her husband on a solar system for their house. Sam is honest, funny and very knowledgeable, and he supplies a turnkey system at reasonable pricing.",
  },
  {
    name: "Bruce J.",
    location: "San Diego, CA",
    date: "May 2017",
    highlight: "Knowledgeable, accommodating and helpful throughout.",
    quote:
      "Sam was knowledgeable, accommodating to change and helpful throughout the process. The installation was clean. I will go with him again if I have the need.",
  },
  {
    name: "Sam Z.",
    location: "Tempe, AZ",
    date: "Jan 2018",
    highlight: "Very knowledgeable, smart and professional.",
    quote:
      "If you're looking for the right professional, talk to Sam. He is very knowledgeable, smart and professional. I definitely recommend him.",
  },
];

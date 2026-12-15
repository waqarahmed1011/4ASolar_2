// Reviews and recommendations for Sam Syed, taken from his public LinkedIn
// recommendations (provided by the client). Light typo fixes only.

export type ReviewGroup = "customer" | "industry" | "engineering";

export interface Review {
  quote: string;
  name: string;
  title: string;
  context: string;
  group: ReviewGroup;
  featured?: boolean;
}

// Short, approved versions used on the homepage slider (order = priority).
export const HOME_TESTIMONIALS = [
  {
    quote:
      "From the survey and planning to the finished product, Sam executed the entire installation with thorough professionalism. He had excellent knowledge of the system and provided multiple alternatives that would work well with our house. Finished exactly on time, no surprises whatsoever.",
    name: "Henry Chang",
    title: "Homeowner",
  },
  {
    quote:
      "Sam installed a complicated off-grid solar system for our two new homes. Because of his analysis and understanding of our needs, we are now enjoying free electricity. An awesome experience we will never forget.",
    name: "Victoria Srour",
    title: "Homeowner",
  },
  {
    quote:
      "Sam managed the installation of a solar system for my home. He got it done quickly and cleanly. There were no problems with the installation or the system. Sam was easy to talk to and incredibly responsive.",
    name: "Jim Knoke",
    title: "Homeowner · Senior Engineer",
  },
  {
    quote:
      "We purchased a solar system from Sam and could not be happier. He was very knowledgeable and helped us understand every step of the process — and stayed in contact after installation to make sure everything ran perfectly.",
    name: "Cindy Forcier",
    title: "Homeowner · Product Manager",
  },
  {
    quote:
      "Sam has installed over 100 solar systems since 2011, with five-star reviews from every customer on Yelp. His team always goes above and beyond to make sure every customer is completely satisfied, through the installation and long after.",
    name: "Mike Neville",
    title: "Solar Industry Professional",
  },
] as const;

export const REVIEWS: Review[] = [
  {
    group: "customer",
    featured: true,
    name: "Henry Chang",
    title: "DGM, Wireless Systems & Standards at Kyocera",
    context: "Residential solar customer",
    quote:
      "Sam installed my PV system and I couldn't be happier. From the survey and planning of the installation to the finished product, he executed the entire installation with thorough professionalism. He had excellent knowledge of the PV system and provided me with various alternatives that could work well with our house. We were told how long it would take to finish the job and there were no surprises in that department. I would recommend anyone interested in a good PV system to hire Sam to do the job.",
  },
  {
    group: "customer",
    featured: true,
    name: "Victoria Srour",
    title: "Owner",
    context: "Off-grid solar customer — two homes",
    quote:
      "Muqheet's customer service, reliability, trustworthiness and care for homeowners' interests were the reason to stay with this company. He installed a very complicated off-grid solar system for our two new homes. Because of his analysis and understanding of our needs, we are now enjoying free electricity. It was an awesome experience we will never forget — your hard work and creativity. Thank you very much.",
  },
  {
    group: "customer",
    featured: true,
    name: "Cindy Forcier Vandesand",
    title: "Product Manager, Cisco Meraki",
    context: "Residential solar customer",
    quote:
      "We purchased a solar PV system from Sam last year. He was very knowledgeable and helped us understand the process. He was involved every step of the way and has remained in contact with us to ensure the system is running in tip-top shape. His prior background in engineering was apparent and lent itself well to this role.",
  },
  {
    group: "customer",
    featured: true,
    name: "Jim Knoke, CISSP",
    title: "Homeowner",
    context: "Residential solar customer",
    quote:
      "Sam managed the installation of a solar system for my home. He got it done quickly and nicely. There were no problems with the installation or system that needed to be fixed. Sam was easy to talk to and very responsive.",
  },
  {
    group: "customer",
    name: "Harbhajan Singh Grewal",
    title: "Owner, Profitable Strategies",
    context: "Commercial solar customer",
    quote:
      "Muqheet is an expert on residential and commercial solar. He is very thorough in his design and execution. He went beyond the call of duty on our solar project and we are delighted with the progress.",
  },
  {
    group: "customer",
    name: "Mohammed Saleem",
    title: "Founder & CEO, sVector",
    context: "1.2 MW solar projects, Kuwait Ministry of Electricity & Water",
    quote:
      "I worked with Muqheet on 1.2 MW solar projects for the Kuwait Ministry of Electricity and Water. Muqheet brings 100% dedication to a project. He is very sound technically and creative in providing solutions. He is a tremendous resource to us when we need help and advice on projects with solar, solar thermal and wind energy elements.",
  },
  {
    group: "customer",
    name: "Dilip Sontakey",
    title: "Co-Founder & CTO, BIOSTRAP",
    context: "Solar power plant project, Kuwait",
    quote:
      "I had an opportunity to work with Sam on a solar power plant project in Kuwait. His in-depth knowledge about all the aspects of solar power plants was evident from the design work he proposed for this project. Additionally his attitude, dedication and urge for perfection make him a very valuable partner and contractor.",
  },
  {
    group: "industry",
    featured: true,
    name: "Mike Neville",
    title: "Owner, Neville Design",
    context: "Former student & mentee",
    quote:
      "With a commitment to and track record of 100% customer satisfaction, Sam has installed over 100 solar PV and water pumping systems since 2011. His company has received ALL 5 STARS from EVERY customer on Yelp. All of Sam's customers rave about how knowledgeable he is and how everyone on his team always goes above and beyond to make sure every customer is completely satisfied and supported through the solar process and after the system is installed.",
  },
  {
    group: "industry",
    featured: true,
    name: "William Bliss",
    title: "Littlejohn Exploration",
    context: "Former student, Cuyamaca College",
    quote:
      "The solar industry currently has far too many practitioners selling systems based more on charisma than on good engineering and ethics. Sam repeatedly demonstrates that a system can and should be designed precisely, and explained to the client in a straightforward way, so that consumers can make well-informed decisions and get a very fair price. Like many others, Sam is my go-to source on any question relating to solar energy.",
  },
  {
    group: "industry",
    name: "Charlie Johnson",
    title: "Founder, Makello",
    context: "Industry partner",
    quote:
      "Sam has started and trained a community of over 200 photovoltaic systems installers and project developers in San Diego. Many of his students earn NABCEP accreditation, the highest standard of certification in the solar industry. The values Sam teaches in the classroom are the same values his company upholds outside of it: Ethical Sales, Quality Installation, and Integrity.",
  },
  {
    group: "industry",
    name: "David Demarest",
    title: "Senior Energy Consultant",
    context: "Former student",
    quote:
      "Sam's real-time experience designing and installing systems gives him a perspective for variables that many in this industry lack. Anyone needing the services of a very qualified electrical engineer or solar designer/installation contractor would do very well working with Sam and his company.",
  },
  {
    group: "industry",
    name: "Laurence Goldkamp",
    title: "Installer, GRID Alternatives",
    context: "Former student",
    quote:
      "Sam knows his stuff. He is a very humble man and supremely funny. So many people with different backgrounds, ages and experience — we were all treated the same. He gave me the hope and the foot in the door to make it in the solar industry.",
  },
  {
    group: "industry",
    name: "Daniel Wise",
    title: "Urban Community Garden Advocate",
    context: "Colleague, Cuyamaca College",
    quote:
      "His willingness to teach and reach all his students through direct challenges and humorous side notes make his class a top vocational training program at Cuyamaca College. His mentorship led me into my new career in solar energy.",
  },
  {
    group: "industry",
    name: "Samer Zubaidi, P.E.",
    title: "Licensed Electrical Engineer",
    context: "Worked together on an off-grid PV system",
    quote:
      "I have worked with Sam installing an off-grid PV solar system with battery backup. He showed a lot of knowledge in this field and is very smart in choosing the way of doing the job.",
  },
  {
    group: "industry",
    name: "Nehemiah Fulbright",
    title: "Former student",
    context: "Solar PV course",
    quote:
      "Sam was very patient and would make sure that each and every student completely understood the material. He always took the time to answer everyone's questions and never belittled anyone. He is definitely the type of professor who can make a difficult subject fun and interesting.",
  },
  {
    group: "engineering",
    name: "Daniel Scire",
    title: "Lead Engineer, Motorola Solutions",
    context: "Same team at Motorola",
    quote:
      "While working with Muqheet on diverse, complicated projects over several years, I learned that he is an extremely dependable, knowledgeable and dedicated engineer with strong technical skills who is always willing to go the extra mile. If Muqheet is working on your project, you know you have a team member who will not allow the project to fail.",
  },
  {
    group: "engineering",
    name: "Mike Hurtubise",
    title: "Former manager",
    context: "Managed Sam directly",
    quote:
      "Sam is a detail-oriented engineer and manager. He has my complete trust when dealing both with projects and with clients. Sam takes great pride in producing high-quality deliverables, on time and within budget.",
  },
  {
    group: "engineering",
    name: "David Afshar",
    title: "Senior Supplier Quality Engineer",
    context: "Same team at Motorola",
    quote:
      "He has thorough knowledge and clear understanding of things, is confident, diligent and very easy to work with. You can totally rely on Muqheet to get things done on or ahead of time. His commitment to quality speaks to his Six Sigma training and good practices of product development and manufacturing.",
  },
  {
    group: "engineering",
    name: "Arun Victor",
    title: "Engineering Leader",
    context: "Motorola",
    quote:
      "He has worked on the hardware design and implementation of several Motorola cryptographic platforms. His thoroughness and attention to detail have been particularly valuable, especially given the nature of the products he has worked on.",
  },
];

export const REVIEW_GROUP_LABELS: Record<ReviewGroup, string> = {
  customer: "Customers",
  industry: "Students & industry peers",
  engineering: "Engineering colleagues",
};

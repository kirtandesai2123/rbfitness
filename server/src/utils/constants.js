const GYM_INFO = {
  name: 'RB Fitness',
  address: 'Atmiya Complex, Gandevi, Navsari, Gujarat 396360',
  phone: '+91 91730 82488',
  whatsapp: '919173082488',
  socials: {
    instagram: 'https://www.instagram.com/rbfitness__2488',
    facebook: 'https://www.facebook.com/rbfitness2488',
  },
  hours: {
    morning: '5:30 AM – 10:30 AM',
    evening: '4:00 PM – 9:00 PM',
    offDay: 'Sunday',
  },
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3729.31029557831!2d72.99385637635147!3d20.819172794942055!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be0f31d4d10f019%3A0x2929a64c20ebbecd!2sRBFitness!5e0!3m2!1sen!2sin!4v1774346954690!5m2!1sen!2sin',
};

// LEADERSHIP & COACHING: PRIYANK PATEL (FOUNDER) & AKSHAT PATEL (HEAD TRAINER)
const DEFAULT_TRAINERS = [
  {
    id: 1,
    name: 'Priyank Patel',
    role: 'Founder & Director',
    specialization: 'Gym Leadership, Athlete Development & Operations',
    image_url: '/assets/priyank_patel.jpeg',
    bio: 'Founder and visionary behind RB Fitness Gandevi. Established the premier fitness destination at Atmiya Complex to deliver top-tier equipment, an inclusive culture, and honest training standards to the local community.',
    phone: '+91 91730 82488',
  },
  {
    id: 2,
    name: 'Akshat Patel',
    role: 'Head Trainer & Coach',
    specialization: 'Strength Training, Form Biomechanics & Recomposition',
    image_url: '/assets/akshat_patel.jpeg',
    bio: 'Head Trainer at RB Fitness. Dedicated to form-first lifting, injury prevention, progressive overload, and custom nutritional guidance on the Gandevi gym floor.',
    phone: '+91 91730 82488',
  },
];

const DEFAULT_FACILITIES = [
  { id: 1, title: 'Olympic Free Weights & Dumbbell Floor', description: 'Complete dumbbell sets ranging up to 50kg, Olympic barbells, flat & incline bench presses for serious hypertrophy.', image_url: '/assets/weight.jpeg' },
  { id: 2, title: 'Cardio Endurance Deck', description: 'Commercial grade treadmills, cross-trainers, and spin bikes calibrated for stamina, conditioning, and fat loss.', image_url: '/assets/machine_cardio.jpeg' },
  { id: 3, title: 'Multi-Angle Cable & Biomechanics Machines', description: 'Precision cable crossovers, lat pulldown stations, seated rows, and selectorized machinery for targeted muscle activation.', image_url: '/assets/machine2.jpeg' },
  { id: 4, title: 'Heavy Compound & Leg Power Station', description: 'Heavy-duty power racks, squat cages, leg press, and hack squat equipment built for strength progression.', image_url: '/assets/about_us.jpg' },
];

const DEFAULT_PLANS = [
  {
    category: 'Gym Membership',
    slug: 'gym',
    plans: [
      { id: 1, name: '1 Month Membership', duration_days: 30, price: 1000, features: ['Full Gym Floor Access (Mon–Sat)', 'Morning & Evening Shift Access', 'Locker & Changing Amenities', 'Workout Routine Support'] },
      { id: 2, name: '3 Months (Quarterly)', duration_days: 90, price: 2400, features: ['Save ₹600 on Quarterly Pack', 'Full Equipment & Cardio Floor', 'Diet Consultation Included', 'Progress Tracking with Coach'] },
      { id: 3, name: '6 Months (Half-Yearly)', duration_days: 180, price: 4500, features: ['Save ₹1,500 on 6-Month Plan', 'Complete Body Conditioning Blueprint', 'Routine Split Personalization', 'Free Freeze Option (up to 10 days)'] },
      { id: 4, name: '12 Months (Annual Elite)', duration_days: 365, price: 9000, features: ['Best Value (Just ₹750 / Month)', '365 Days Unrestricted Access', 'Complete Nutrition Blueprint', 'Exclusive Member Benefits'] },
    ],
  },
  {
    category: '1-on-1 Personal Coaching with Akshat',
    slug: 'pt',
    plans: [
      { id: 5, name: 'Personal Training by Akshat Patel', duration_days: 30, price: 5000, features: ['Direct 1-on-1 Daily Coaching with Akshat', 'Form Correction & Zero-Injury Posture Focus', 'Custom Macro & Calorie Meal Plan', 'Weekly Body Stat Check-ins'] },
    ],
  },
];

module.exports = { GYM_INFO, DEFAULT_FACILITIES, DEFAULT_TRAINERS, DEFAULT_PLANS };

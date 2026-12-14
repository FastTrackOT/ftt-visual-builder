/* ==== Starter Recipes & Visual Stories Data === */
window.FTT_DATA = (function () {
  const DEFAULT_ITEMS = [
    {
      id: "vs-morning",
      type: "routine",
      title: "Morning Getting Ready Story",
      difficulty: "Easy",
      time: "20 Mins",
      servings: "Daily",
      desc: "Step-by-step morning visual guide to get washed, dressed, fed, and ready for the day.",
      image: "",
      icon: "heat",
      category: "Morning Routine",
      creator: "Fast Track Therapy",
      ingredients: [],
      tools: [],
      steps: [
        { num: 1, text: "Turn off alarm, sit up on the edge of the bed, and stretch.", image: "", icon: "heat", timerSeconds: 0, warning: "" },
        { num: 2, text: "Go to the bathroom, use the toilet, and wash hands with soap for 20 seconds.", image: "", icon: "bowl", timerSeconds: 20, warning: "" },
        { num: 3, text: "Brush your teeth thoroughly (top, bottom, front, and back) for 2 minutes.", image: "", icon: "spoon", timerSeconds: 120, warning: "Do not swallow toothpaste. Rinse mouth with water." },
        { num: 4, text: "Put on clean underwear, shirt, pants, and socks.", image: "", icon: "cutlery", timerSeconds: 0, warning: "" },
        { num: 5, text: "Eat breakfast and drink a full glass of water.", image: "", icon: "bowl", timerSeconds: 0, warning: "" },
        { num: 6, text: "Check your bag (keys, phone, wallet, water bottle) and put on shoes.", image: "", icon: "cutlery", timerSeconds: 0, warning: "" }
      ]
    },
    {
      id: "vs-handwash",
      type: "routine",
      title: "Handwashing Visual Steps",
      difficulty: "Easy",
      time: "1 Min",
      servings: "Hygiene",
      desc: "Clear visual sequence for washing hands thoroughly before cooking or after using the bathroom.",
      image: "",
      icon: "bowl",
      category: "Self-Care",
      creator: "Fast Track Therapy",
      ingredients: [],
      tools: [],
      steps: [
        { num: 1, text: "Turn on tap to warm water and wet both hands completely.", image: "", icon: "bowl", timerSeconds: 0, warning: "Check water temperature so it is warm, not hot." },
        { num: 2, text: "Apply 1 pump of soap and scrub palms, backs of hands, between fingers, and thumbs for 20 seconds.", image: "", icon: "bowl", timerSeconds: 20, warning: "" },
        { num: 3, text: "Rinse all soap off under running water and dry with a clean towel.", image: "", icon: "bowl", timerSeconds: 0, warning: "" }
      ]
    },
    {
      id: "ac-toastie",
      type: "recipe",
      title: "Classic Cheese Toastie",
      difficulty: "Easy",
      time: "10 Mins",
      servings: "1 Toastie",
      desc: "Golden toasted bread with warm melted cheddar cheese made in a frying pan.",
      image: "",
      icon: "bread",
      category: "Lunch",
      creator: "Fast Track Therapy",
      ingredients: [
        { name: "2 slices bread", icon: "bread", image: "" },
        { name: "2 slices cheddar cheese", icon: "cheese", image: "" },
        { name: "1 tablespoon butter", icon: "spoon", image: "" }
      ],
      tools: [
        { name: "Frying pan", icon: "stove", image: "" },
        { name: "Spatula / flipper", icon: "cutlery", image: "" },
        { name: "Butter knife", icon: "cutlery", image: "" },
        { name: "Dinner plate", icon: "bowl", image: "" }
      ],
      steps: [
        { num: 1, text: "Place two slices of bread flat on your chopping board.", image: "", icon: "bread", timerSeconds: 0, warning: "" },
        { num: 2, text: "Spread butter evenly on one side of each bread slice.", image: "", icon: "spoon", timerSeconds: 0, warning: "" },
        { num: 3, text: "Turn one slice over so butter is on board. Put cheese slices on top.", image: "", icon: "cheese", timerSeconds: 0, warning: "" },
        { num: 4, text: "Put the second bread slice on top with butter facing upwards.", image: "", icon: "bread", timerSeconds: 0, warning: "" },
        { num: 5, text: "Turn stove to medium heat and place sandwich in frying pan. Cook for 3 minutes until golden brown.", image: "", icon: "stove", timerSeconds: 180, warning: "Stovetop and frying pan will get hot. Do not touch the pan directly." },
        { num: 6, text: "Carefully flip the toastie with spatula and cook other side for 2 minutes until cheese melts.", image: "", icon: "stove", timerSeconds: 120, warning: "Take care when flipping hot sandwich to avoid oil splatters." },
        { num: 7, text: "Turn off the stove. Transfer toastie onto your plate with spatula and let cool for 1 minute.", image: "", icon: "cutlery", timerSeconds: 60, warning: "The melted cheese inside will be very hot. Let it cool before eating." }
      ]
    },
    {
      id: "ac-micro-eggs",
      type: "recipe",
      title: "Microwave Scrambled Eggs",
      difficulty: "Easy",
      time: "4 Mins",
      servings: "1 Person",
      desc: "Fluffy scrambled eggs made safely in a mug without using a hot stovetop.",
      image: "",
      icon: "bowl",
      category: "Breakfast",
      creator: "Fast Track Therapy",
      ingredients: [
        { name: "2 fresh eggs", icon: "cutlery", image: "" },
        { name: "2 tablespoons milk", icon: "spoon", image: "" },
        { name: "1 teaspoon butter", icon: "spoon", image: "" }
      ],
      tools: [
        { name: "Microwave-safe mug", icon: "bowl", image: "" },
        { name: "Fork", icon: "cutlery", image: "" },
        { name: "Oven mitts", icon: "heat", image: "" }
      ],
      steps: [
        { num: 1, text: "Rub butter around the inside of your microwave-safe mug so eggs do not stick.", image: "", icon: "spoon", timerSeconds: 0, warning: "" },
        { num: 2, text: "Crack 2 eggs into the mug. Check for any pieces of eggshell and remove them.", image: "", icon: "cutlery", timerSeconds: 0, warning: "Wash your hands thoroughly with soap after handling raw eggshells." },
        { num: 3, text: "Add 2 tablespoons of milk and a pinch of salt and pepper.", image: "", icon: "spoon", timerSeconds: 0, warning: "" },
        { num: 4, text: "Whisk vigorously with a fork until eggs and milk are yellow and fully blended.", image: "", icon: "spoon", timerSeconds: 0, warning: "" },
        { num: 5, text: "Place mug in microwave. Cook on high for 45 seconds.", image: "", icon: "heat", timerSeconds: 45, warning: "" },
        { num: 6, text: "Take mug out using oven mitt. Stir gently with fork, then microwave for another 30 seconds.", image: "", icon: "heat", timerSeconds: 30, warning: "The mug handle may be hot. Always use an oven mitt or paper towel." },
        { num: 7, text: "Let stand for 1 minute to finish cooking. Stir once more and enjoy.", image: "", icon: "cutlery", timerSeconds: 60, warning: "Steam escaping from the mug will be hot." }
      ]
    }
  ];

  return { DEFAULT_ITEMS };
})();

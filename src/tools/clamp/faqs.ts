export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: "What does CSS clamp() do?",
    answer:
      "CSS clamp(min, preferred, max) locks a fluid value between a minimum and maximum boundary. As the browser viewport widens, font size scales linearly according to the middle preferred expression and stops automatically at both ends.",
  },
  {
    question: "What viewport widths should I choose?",
    answer:
      "Most modern responsive websites scale nicely between 360px (standard mobile phones) and 1440px (wide laptops). Narrowing the range makes the size grow steeper across tablets; widening it produces a gentler slope.",
  },
  {
    question: "Does clamp work in every browser?",
    answer:
      "Yes. CSS clamp() has been supported across Chrome, Safari, Edge, and Firefox since 2020 with global evergreen browser coverage and zero JavaScript needed.",
  },
  {
    question: "Can I use it for spacing too?",
    answer:
      "Yes. Paste the Copy Value Only clamp() output into section padding, margin, container gap, or CSS custom properties such as --space-section: clamp(...) so vertical rhythm breathes cleanly alongside your type.",
  },
  {
    question: "Is anything uploaded anywhere?",
    answer:
      "Nothing is uploaded. Every rem conversion, linear viewport slope calculation, and preview update runs 100% locally in your browser.",
  },
];

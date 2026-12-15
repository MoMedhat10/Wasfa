export interface Faq {
    question: string;
    answer: string;
}

export const FAQS: Faq[] = [
    {
        question: "What counts as a search?",
        answer: "Each time you press Search with a new set of ingredients, it counts as one search. Running the same set again that day is free, and browsing featured recipes doesn’t count. Without an account you get 3 searches a day.",
    },
    {
        question: "Can I change plans anytime?",
        answer: "Yes. Switch between Basic and Pro whenever you like; the difference is billed or credited straight away. If you cancel, you keep your plan until the end of the billing period.",
    },
    {
        question: "What happens if I hit my search limit?",
        answer: "You’ll be asked to upgrade, or you can wait for your searches to reset at midnight (Cairo time). You can still browse featured recipes and open your saved ones.",
    },
    {
        question: "Is there a free trial for paid plans?",
        answer: "The free plan includes 10 searches a day, so you can try Wasfa properly before upgrading.",
    },
];

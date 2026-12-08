export interface Faq {
    question: string;
    answer: string;
}

export const FAQS: Faq[] = [
    {
        question: "What counts as a search?",
        answer: "Each time you search for recipes using ingredients or keywords, it counts as one search. Browsing featured recipes doesn’t count against your limit.",
    },
    {
        question: "Can I change plans anytime?",
        answer: "Yes. Switch between Basic and Pro whenever you like; the difference is billed or credited straight away. If you cancel, you keep your plan until the end of the billing period.",
    },
    {
        question: "What happens if I hit my search limit?",
        answer: "You’ll be asked to upgrade or wait for your monthly limit to reset. You can still browse featured recipes and open your saved ones.",
    },
    {
        question: "Is there a free trial for paid plans?",
        answer: "The free plan includes 10 searches a month, so you can try Wasfa properly before upgrading.",
    },
];

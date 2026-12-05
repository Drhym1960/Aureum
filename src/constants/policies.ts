export const POLICIES = {
  terms: {
    title: 'Terms of Use',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Agreement',
        body: 'By creating an account with Aureum you agree to these Terms of Use. Aureum provides private psychic, clairvoyant, tarot, and telepathic readings and live chat minutes from a single advisor. If you do not agree, please do not use the service.',
      },
      {
        heading: 'Eligibility',
        body: 'You must be at least 18 years old to purchase a reading or live minutes. You are responsible for the accuracy of the email and payment details you provide.',
      },
      {
        heading: 'Accounts',
        body: 'Keep your login private. You are responsible for activity on your account. The Advisor Portal is reserved for the single owner account and cannot be granted to clients.',
      },
      {
        heading: 'Orders and delivery',
        body: 'Standard readings are sold at a fixed price and must be delivered in your private thread within three hours of purchase. Live chat is sold in minute packages; unused minutes roll over on your account. All conversation for a client lives in one thread.',
      },
      {
        heading: 'Photographs',
        body: 'You may attach photographs to a reading. Images are stored securely and are visible only to you and the advisor. Do not upload images of minors or content you do not have the right to share.',
      },
      {
        heading: 'Acceptable use',
        body: 'Do not use Aureum for unlawful purposes, harassment, or to request medical, legal, or financial professional advice. Readings are not a substitute for licensed counsel.',
      },
      {
        heading: 'Termination',
        body: 'We may suspend an account that violates these terms. You may close your account from Profile. Closing an account does not automatically refund unused credits or minutes; see the Refund Policy.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: 'What we collect',
        body: 'We collect your name, email, authentication identifiers, questions, uploaded photographs, order history, live chat messages, credit balances, device push tokens, and Google Play purchase tokens. We do not store full card numbers.',
      },
      {
        heading: 'How we use it',
        body: 'Data is used to deliver readings, run live chat, process payments, send order emails and push notifications, and keep the advisor and client thread accurate. We do not sell your personal information.',
      },
      {
        heading: 'Who can see a reading',
        body: 'Your questions, photographs, and messages are visible only to you and the single Aureum advisor. Other clients cannot see your thread.',
      },
      {
        heading: 'Processors',
        body: 'We use Firebase (authentication, database, storage, functions, messaging), Google Play Billing (payments), Resend (transactional email), and Expo (push delivery). Each processor acts on our instructions.',
      },
      {
        heading: 'Retention',
        body: 'Account, order, and thread data remain until you request deletion, unless we must keep records for legal or accounting reasons. You may request deletion from Profile or by emailing privacy@aureum.app.',
      },
      {
        heading: 'Your rights',
        body: 'Depending on where you live, you may request access, correction, export, or deletion of your data. Contact privacy@aureum.app.',
      },
    ],
  },
  refund: {
    title: 'Refund Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Readings',
        body: 'If a standard reading is not delivered within three hours, you may request a full refund of that order. Once a reading is marked Completed and delivered in your thread, it is not refundable except where required by law.',
      },
      {
        heading: 'Live minutes',
        body: 'Unused live minutes roll over and remain on your account. Minutes already consumed in a live session are not refundable. Unopened minute packages may be refunded within 24 hours of purchase if no minutes from that purchase have been used.',
      },
      {
        heading: 'Question credits',
        body: 'Unused question credits may be refunded within 24 hours of purchase. A credit that has been applied to an order follows the reading refund rules.',
      },
      {
        heading: 'How to request',
        body: 'Use Profile → Request a refund, or email billing@aureum.app with your order time and email. Refunds are issued through Google Play according to Play’s refund policy.',
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Entertainment and guidance',
        body: 'Aureum readings and live chat are offered for entertainment, reflection, and personal guidance only. They are not statements of fact, professional advice, or a guarantee of any outcome.',
      },
      {
        heading: 'Not medical, legal, or financial advice',
        body: 'Nothing in a reading should be treated as medical, psychiatric, legal, tax, or financial advice. Consult a licensed professional for those matters. If you are in crisis, contact local emergency services or a crisis line.',
      },
      {
        heading: 'No warranties',
        body: 'Results vary. You remain responsible for your decisions. To the fullest extent allowed by law, Aureum is not liable for actions taken or not taken based on a reading or live conversation.',
      },
      {
        heading: 'Photographs and third parties',
        body: 'If you upload a photograph of another adult, you confirm you have the right to share it for a private reading. Do not upload images of anyone under 18.',
      },
    ],
  },
} as const;

export type PolicySlug = keyof typeof POLICIES;

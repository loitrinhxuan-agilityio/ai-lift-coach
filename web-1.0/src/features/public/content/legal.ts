/* Our own short sample text. It describes what this demonstration really does. */

export interface LegalSection {
  title: string
  text?: string[]
  items?: string[]
}

export interface LegalDoc {
  tab: string
  heading: string
  sections: LegalSection[]
}

export const LEGAL: Record<'privacy' | 'terms', LegalDoc> = {
  privacy: {
    tab: 'Privacy',
    heading: 'Privacy notice (sample)',
    sections: [
      {
        title: 'What this is',
        text: ['AI Lift Coach is a portfolio demonstration. There is no company behind it, no account system and no database.'],
      },
      {
        title: 'What is kept',
        items: [
          'One value in your browser’s local storage, named ai-lift-coach.signed-in, saying that you pressed a sign-in button.',
          'Training, food, body and goal records are invented and held in memory. Reloading the page resets them.',
          'The app sets no cookies.',
        ],
      },
      {
        title: 'What you type',
        text: [
          'The sign-in, sign-up and contact forms check what you write and discard it. The app does not store, log or send it.',
          'Do not enter a real password, health details or anything else you would mind losing control of.',
        ],
      },
      {
        title: 'What leaves your browser',
        items: [
          'The app loads its own files from wherever it is hosted. That host may keep ordinary server logs; the app adds nothing to them.',
          'It makes no analytics, advertising or sign-in requests.',
          'A Copy button puts the shown text on your clipboard when you press it.',
        ],
      },
      {
        title: 'Removing it',
        text: ['Sign out removes the stored value. Clearing this site’s data in your browser does the same.'],
      },
      {
        title: 'If it became a real service',
        text: ['A backend and agent access are planned and not built. Before either stored anything about a person, this sample would have to be replaced by a real notice.'],
      },
    ],
  },
  terms: {
    tab: 'Terms',
    heading: 'Terms of use (sample)',
    sections: [
      {
        title: 'A demonstration',
        text: ['AI Lift Coach is shown to demonstrate an idea. Using it opens no account and creates no service you can rely on.'],
      },
      {
        title: 'Not medical or training advice',
        text: [
          'The next weights come from simple rules applied to logged sets. They are not medical advice and not a judgement about what your body can do.',
          'Use your own judgement, lift with proper safety equipment, and see a qualified professional about pain or a health condition.',
        ],
      },
      {
        title: 'What not to enter',
        items: ['A real password.', 'Health details or personal information about you or anyone else.', 'Keys or other secrets.'],
      },
      {
        title: 'Prices',
        text: ['Nothing is for sale. The plans on the front page are placeholders with no price, and no payment can be made.'],
      },
      {
        title: 'No promises',
        text: ['The demonstration is offered as it is. It may be wrong, change or disappear without notice.'],
      },
      {
        title: 'Questions',
        text: ['The contact page shows how a message would be written. Nothing is sent from it.'],
      },
    ],
  },
}

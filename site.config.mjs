// ATERNZ Studio: everything you need to edit lives in this file.
// Anything left empty ('' or []) is simply left off the site.
export default {
  // Your live address, e.g. 'https://aternz.com'. On Vercel you can leave it empty:
  // the build uses the project's own address.
  siteUrl: '',

  // REQUIRED before launch: at least one of these two, or the contact form can't send.
  // formEndpoint: the URL a form service gives you, e.g. 'https://formspree.io/f/abcdwxyz'
  // email: shown on the page; also used by the form if there is no formEndpoint
  formEndpoint: '',
  email: '',

  // e.g. 2 gives "We'll reply within 2 working days..."
  replyDays: '',

  // Full links, e.g. 'https://www.linkedin.com/company/...'
  social: { LinkedIn: '', Instagram: '', GitHub: '' },

  // The "Selected work" section appears once there is at least one project.
  // Put images in public/work/ (the first is shown widest: about 1600 x 800; others 1000 x 1000).
  // { name: '', client: '', result: '', image: '/work/example.jpg', alt: 'What the image shows', url: '' }
  projects: [],
};

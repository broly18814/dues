/*
 * Dues settings for optional online features.
 * Leave a value empty ('') to keep that feature switched off.
 */
window.DUES_CONFIG = {
  // Visitor & usage counter (GoatCounter). Put only the site code,
  // e.g. 'dues' if your dashboard is https://dues.goatcounter.com
  goatcounterCode: 'dues-khata',

  // Feedback form (Google Forms). Filled in from the form's pre-filled link.
  feedback: {
    formId: '1FAIpQLScxvgvH8RmWLy88sRtWHDOg91PoxSfihQPetcOqOuW0H1JK7A', // the long id in https://docs.google.com/forms/d/e/<formId>/viewform
    fields: {
      rating: 'entry.105209854', // entry.xxxxx for "How useful is Dues?"
      needs: 'entry.148046732', // entry.xxxxx for "What would make it more useful?"
      pay: 'entry.618506822', // entry.xxxxx for "Would you pay ₹299 a month for automatic reminders?"
      business: 'entry.377409191', // entry.xxxxx for "What does your business do?"
      message: 'entry.1551866610', // entry.xxxxx for "Anything else you need?"
      review: 'entry.460253444', // entry.xxxxx for "Short review"
      publish: 'entry.626510256', // entry.xxxxx for "Can we show your review on the site?"
      name: 'entry.238992104', // entry.xxxxx for "First name and city"
    },
  },
};

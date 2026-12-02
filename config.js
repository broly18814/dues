/*
 * Dues settings for optional online features.
 * Leave a value empty ('') to keep that feature switched off.
 */
window.DUES_CONFIG = {
  // Visitor & usage counter (GoatCounter). Put only the site code,
  // e.g. 'dues' if your dashboard is https://dues.goatcounter.com
  goatcounterCode: '',

  // Feedback form (Google Forms). Filled in from the form's pre-filled link.
  feedback: {
    formId: '', // the long id in https://docs.google.com/forms/d/e/<formId>/viewform
    fields: {
      rating: '',   // entry.xxxxx for "How useful is Dues?"
      needs: '',    // entry.xxxxx for "What would make it more useful?"
      pay: '',      // entry.xxxxx for "Would you pay ₹299 a month for automatic reminders?"
      business: '', // entry.xxxxx for "What does your business do?"
      message: '',  // entry.xxxxx for "Anything else you need?"
      review: '',   // entry.xxxxx for "Short review"
      publish: '',  // entry.xxxxx for "Can we show your review on the site?"
      name: '',     // entry.xxxxx for "First name and city"
    },
  },
};

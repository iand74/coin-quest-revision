// Official exam board links. [exam, series, question paper, mark scheme]
window.PAPERS = (() => {
  const a = (code, t) => `https://filestore.aqa.org.uk/sample-papers-and-mark-schemes/2023/june/AQA-${code}-${t}-JUN23.PDF`, o = f => `https://www.ocr.org.uk/Images/${f}.pdf`;
  const u1 = 'the-business-environment', u2 = 'working-in-business', q = 'question-paper-', m = 'mark-scheme-';
  return {
    sport: { all: ['All AQA PE papers', 'https://www.aqa.org.uk/subjects/physical-education/a-level/physical-education-7582/assessment-resources'], list: [
      ['Paper 1', 'June 2023', a(75821, 'QP'), a(75821, 'MS')], ['Paper 2', 'June 2023', a(75822, 'QP'), a(75822, 'MS')]] },
    psychology: { note: 'These follow the older specification. Skip anything you have not been taught, such as Zimbardo.', all: ['All AQA AS Psychology papers', 'https://www.aqa.org.uk/subjects/psychology/as-level/psychology-7181/assessment-resources'], list: [
      ['Paper 1', 'June 2023', a(71811, 'QP'), a(71811, 'MS')], ['Paper 2', 'June 2023', a(71812, 'QP'), a(71812, 'MS')]] },
    business: { all: ['All OCR Business papers', 'https://www.ocr.org.uk/qualifications/cambridge-technicals/business/assessment/'], list: [
      ['Unit 1', 'June 2025', o('752991-' + q + u1), o('753001-' + m + u1)], ['Unit 2', 'June 2025', o('752993-' + q + u2), o('753002-' + m + u2)],
      ['Unit 1', 'January 2025', o('743056-' + q + u1), o('743066-' + m + u1)], ['Unit 2', 'January 2025', o('743058-' + q + u2), o('743067-' + m + u2)],
      ['Unit 1', 'June 2024', o('727261-' + q + u1), o('727271-' + m + u1)], ['Unit 2', 'June 2024', o('727263-' + q + u2), o('727272-' + m + u2)]] }
  };
})();

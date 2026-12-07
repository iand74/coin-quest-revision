// Helper for the "-more" files. add(subject, paper, topic, [[question, [CORRECT, wrong, wrong, wrong], explanation, picture], ...])
// picture: three emoji in a string, or a diagram such as ['table', [['A','1']]]
window.add = (sub, paper, topic, list) => list.forEach(q => BANK[sub].papers[paper].push([topic, q[0], q[1], q[2], typeof q[3] === 'string' ? ['scene', ...q[3].split(' ')] : q[3], '']));

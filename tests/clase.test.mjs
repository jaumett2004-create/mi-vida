import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES, addCourse } from '../src/state/courses.js';

test('curso de instituto: crea sus asignaturas por temas y no toca otros cursos', () => {
  let n = 0;
  const uid = (p) => `${p}${n++}`;
  const st = { atpl: { courses: [], subjects: [], tests: [] } };
  addCourse(st, uid, { template: 'oposicion' });
  const before = st.atpl.subjects.length;
  const id = addCourse(st, uid, { template: 'clase' });
  const mine = st.atpl.subjects.filter((s) => s.courseId === id);
  assert.equal(mine.length, 6);
  assert.ok(mine.every((s) => s.kind === 'temas' && s.topics.length === 0));
  assert.equal(st.atpl.subjects.length, before + 6);
  assert.equal(new Set(TEMPLATES.map((t) => t.key)).size, TEMPLATES.length);
});

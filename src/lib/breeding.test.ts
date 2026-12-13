import {expect,test} from 'vitest';import {dueDate,reminderDates,relatedWarning,occupancy} from './breeding'
test('due date +31',()=>expect(dueDate('2026-01-01')).toBe('2026-02-01'))
test('custom gestation',()=>expect(dueDate('2026-01-01',30)).toBe('2026-01-31'))
test('reminders',()=>expect(reminderDates('2026-02-01')).toEqual(['2026-01-25','2026-01-29','2026-02-01']))
test('relatives',()=>{expect(relatedWarning({id:'A'},{id:'B',fatherId:'A'})).toBe('parent-child')
 expect(relatedWarning({id:'A',motherId:'M'},{id:'B',motherId:'M'})).toBe('siblings')
 expect(relatedWarning({id:'A'},{id:'B'})).toBeNull()})
test('capacity',()=>expect(occupancy(4,4).full).toBe(true))

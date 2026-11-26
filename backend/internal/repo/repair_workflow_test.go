package repo

import "testing"

func TestRepairTransitions(t *testing.T) {
	for _, c := range []struct {
		from, to string
		want     bool
	}{{"ส่งซ่อม", "กำลังซ่อม", true}, {"ส่งซ่อม", "ส่งคืนแล้ว", false}, {"กำลังซ่อม", "รอส่งคืน", true}, {"กำลังซ่อม", "รอพิจารณาเลิกใช้งาน", true}, {"รอส่งคืน", "ส่งคืนแล้ว", true}, {"รอพิจารณาเลิกใช้งาน", "ซ่อมไม่ได้", true}, {"ส่งคืนแล้ว", "กำลังซ่อม", false}} {
		if allowedRepairTransition(c.from, c.to) != c.want {
			t.Errorf("%s -> %s", c.from, c.to)
		}
	}
}

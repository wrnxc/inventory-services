package timeutil

import (
	"testing"
	"time"
)

func TestDueDateUsesThailandCalendar(t *testing.T) {
	due := time.Date(2026, 12, 18, 0, 0, 0, 0, time.UTC)
	if IsPastDate(due, time.Date(2026, 12, 18, 16, 59, 59, 0, time.UTC)) {
		t.Fatal("due today must not become overdue at 23:59 Thailand time")
	}
	if !IsPastDate(due, time.Date(2026, 12, 18, 17, 0, 0, 0, time.UTC)) {
		t.Fatal("due yesterday must become overdue at midnight Thailand time")
	}
}

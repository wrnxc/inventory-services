package timeutil

import (
	"time"
	_ "time/tzdata"
)

// Bangkok is the business calendar (Thailand, UTC+07:00).
var Bangkok = time.FixedZone("Asia/Bangkok", 7*60*60)

// IsPastDate compares a PostgreSQL DATE (calendar fields, not an instant)
// with today's date in Thailand. A return due today is not overdue.
func IsPastDate(date, now time.Time) bool {
	y, m, d := date.Date()
	due := time.Date(y, m, d, 0, 0, 0, 0, Bangkok)
	ny, nm, nd := now.In(Bangkok).Date()
	today := time.Date(ny, nm, nd, 0, 0, 0, 0, Bangkok)
	return due.Before(today)
}

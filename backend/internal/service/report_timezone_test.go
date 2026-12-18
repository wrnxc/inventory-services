package service

import (
	"testing"
	"time"
)

func TestReportDateThailandMidnight(t *testing.T) {
	date, err := parseReportDate("2026-12-18")
	if err != nil || date == nil {
		t.Fatalf("parse report date: %v", err)
	}
	want := time.Date(2026, 12, 17, 17, 0, 0, 0, time.UTC)
	if !date.Equal(want) {
		t.Fatalf("expected Thailand midnight %s, got %s", want, date)
	}
}

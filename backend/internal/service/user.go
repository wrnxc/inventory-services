package service

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"regexp"
	"strings"

	"github.com/wrnxc/inventory-service/internal/repo"
	"golang.org/x/crypto/bcrypt"
)

var usernamePattern = regexp.MustCompile(`^[A-Za-z0-9._-]{1,50}$`)
var validUserRoles = map[string]bool{"system_admin": true, "admin": true, "user": true}

func ListManagedUsers(ctx context.Context, db *sql.DB) ([]repo.ManagedUser, error) {
	users, err := repo.ListManagedUsers(ctx, db)
	if err != nil {
		return nil, NewAppError(http.StatusInternalServerError, "INTERNAL_ERROR", "unable to list users")
	}
	return users, nil
}

func CreateManagedUser(ctx context.Context, db *sql.DB, actorID int, username, password, role string) (*repo.ManagedUser, error) {
	username = strings.TrimSpace(username)
	if !usernamePattern.MatchString(username) || len(password) < 8 || !validUserRoles[role] {
		return nil, NewAppError(http.StatusUnprocessableEntity, "VALIDATION_ERROR", "invalid username, password or role")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, NewAppError(http.StatusInternalServerError, "INTERNAL_ERROR", "unable to secure password")
	}
	user, err := repo.CreateManagedUser(ctx, db, actorID, username, string(hash), role)
	if err != nil {
		return nil, mapManagedUserError(err)
	}
	return user, nil
}

func UpdateManagedUser(ctx context.Context, db *sql.DB, actorID, targetID int, username, role string) (*repo.ManagedUser, error) {
	username = strings.TrimSpace(username)
	if targetID <= 0 || !usernamePattern.MatchString(username) || !validUserRoles[role] {
		return nil, NewAppError(http.StatusUnprocessableEntity, "VALIDATION_ERROR", "invalid username or role")
	}
	user, err := repo.UpdateManagedUser(ctx, db, actorID, targetID, username, role)
	if err != nil {
		return nil, mapManagedUserError(err)
	}
	return user, nil
}

func SetManagedUserActive(ctx context.Context, db *sql.DB, actorID, targetID int, active bool) (*repo.ManagedUser, error) {
	if targetID <= 0 {
		return nil, NewAppError(422, "VALIDATION_ERROR", "invalid user id")
	}
	user, err := repo.SetManagedUserActive(ctx, db, actorID, targetID, active)
	if err != nil {
		return nil, mapManagedUserError(err)
	}
	return user, nil
}

func ResetManagedUserPassword(ctx context.Context, db *sql.DB, actorID, targetID int, password string) error {
	if targetID <= 0 || len(password) < 8 {
		return NewAppError(http.StatusUnprocessableEntity, "VALIDATION_ERROR", "password must contain at least 8 characters")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return NewAppError(http.StatusInternalServerError, "INTERNAL_ERROR", "unable to secure password")
	}
	if err := repo.ResetManagedUserPassword(ctx, db, actorID, targetID, string(hash)); err != nil {
		return mapManagedUserError(err)
	}
	return nil
}

func mapManagedUserError(err error) error {
	switch {
	case errors.Is(err, repo.ErrUserNotFound):
		return NewAppError(http.StatusNotFound, "USER_NOT_FOUND", "user not found")
	case errors.Is(err, repo.ErrUsernameDuplicated):
		return NewAppError(http.StatusConflict, "USERNAME_DUPLICATED", "username already exists")
	case errors.Is(err, repo.ErrSelfRoleChange):
		return NewAppError(http.StatusConflict, "SELF_ROLE_CHANGE_NOT_ALLOWED", "cannot change your own role")
	case errors.Is(err, repo.ErrSelfDisable):
		return NewAppError(http.StatusConflict, "SELF_DISABLE_NOT_ALLOWED", "cannot disable your own account")
	case errors.Is(err, repo.ErrLastSystemAdmin):
		return NewAppError(http.StatusConflict, "LAST_SYSTEM_ADMIN_NOT_ALLOWED", "at least one active System Admin must remain")
	default:
		return NewAppError(http.StatusInternalServerError, "INTERNAL_ERROR", "unable to manage user")
	}
}

package main

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"time"


	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jackc/pgx/v5"
	"golang.org/x/crypto/bcrypt"
)

//Notestore holds our neon db Connection
type NoteStore struct {
	db *pgxpool.Pool
}

//CreateUser hashes the password and inserts a new user into the database
func (s *NoteStore) CreateUser(ctx context.Context, email, plainPassword string) error {
	hashedBytes, err := bcrypt.GenerateFromPassword([]byte(plainPassword), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	query := `INSERT INTO users (email, password_hash) VALUES ($1, $2)`
	_, err = s.db.Exec(ctx, query, email, string(hashedBytes))
	return err
}

//AuthenticateUser checks if the provided email and password match a user in the database
func (s *NoteStore) AuthenticateUser(ctx context.Context, email, plainPassword string) (int, error) {
	var userID int
	var hashedPassword string

	query := `SELECT id, password_hash FROM users WHERE email = $1`
	err := s.db.QueryRow(ctx, query, email).Scan(&userID, &hashedPassword)
	if err != nil {
		return 0, err
	}

	if err := bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(plainPassword)); err != nil {
		return 0, err
	}

	return userID, nil
}

//CreateSession generates a new session token and saves it for 224 hours
func (s *NoteStore) CreateSession(ctx context.Context, userID int) (string, error) {
	randomBytes := make([]byte, 32)
	_, err := rand.Read(randomBytes); err != nil {
		return "", err
	}
	token := hex.EncodeToString(randomBytes)
	expiresAt := time.Now().Add(224 * time.Hour)

	query := `INSERT INTO sessions (user_id, token, expires_at) VALUES ($1, $2, $3)`
	_, err = s.db.Exec(ctx, query, userID, token, expiresAt)
	if err != nil {
		return "", err
	}
	return token, nil
}

func (s *NoteStore) GetUserBySessionToken(ctx context.Context, token string) (int, error) {
	var u User
	query := `SELECT users.id, users.email, users.created_at 
	FROM sessions 
	JOIN users ON users.id = sessions.user_id 
	WHERE sessions.token = $1 AND sessions.expires_at > NOW()`

	err := s.db.QueryRow(ctx, query, token).Scan(&u.ID, &u.Email, &u.CreatedAt)
	return u, err
}


//CreateNote inserts a new row into neon postgress (like Note::create() in Laravel)
//* is a pointer to existing var NoteStore that already processed by RAM so when u have same Var construct to process u use * to save memmory. 
func (s *NoteStore) CreateNote(ctx context.Context, title, content string) error {
	query := `INSERT INTO notes (title, content) VALUES ($1, $2)`
	//_ throw 1st values which is succed and take 2nd values which is error. in EXEC only have/need to get 1 values which is error. no need succes return.
	_, err := s.db.Exec(ctx, query, title, content)
	return err
}

//GetAllNotes fetches every note from neon porstgres (like Note::all() in Laravel)
func (s *NoteStore) GetAllNotes(ctx context.Context) ([]Note, error) {
	query := `SELECT id, title, content, created_at FROM notes ORDER BY id DESC`

	//in Query return 2 value not like Exec. rows in the db, and the error
	rows, err := s.db.Query(ctx, query)
	// this means if err != (is not Equal) to nil (zero) if its error then its not nil (zero+) so run the {}
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	//empty list from struct model in model.go
	var notes []Note

	//for is loop, rows.Next is pointing the loop to get the next Row and parentheses is to trigger it wether u get the row or not
	for rows.Next() {
		//making new n var from struct Note in model.go
		var n Note
		// 1st part of this is catching error in rows.Scan after ; is to see if the err is nil (zero) if its not zero then return nil, err
		if err := rows.Scan(&n.ID, &n.Title, &n.Content, &n.CreatedAt); err != nil {
			return nil, err
		}
		//the n data that already scanned and correct is inserted to notes. which is Note struct in model.go
		notes = append(notes, n)
	}
	return notes, nil
}

//UpdateNote by ID 
func (s *NoteStore) UpdateNote(ctx context.Context, id int, title, content string) error {
	query := `UPDATE notes SET title = $1, content = $2 WHERE id = $3`
	//is a receipt object returned by PostgreSQL after executing a command. It contains information about the execution of the command, such as the number of rows affected.
	cmdTag, err := s.db.Exec(ctx, query, title, content, id)
	if err != nil {
		return err
	}
	//if no row affected then return errNoRows
	if cmdTag.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}
	return nil
}

//Delete note from DB By ID
func (s *NoteStore) DeleteNote(ctx context.Context, id int) error{
	query := `DELETE FROM notes WHERE id = $1`
	cmdTag, err := s.db.Exec(ctx, query, id)
	if err !=nil {
		return err
	}
	if cmdTag.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}
	return nil
}

package main

import "time"

//Note is our Model (just like Note.php in Laravel).
// Each field matches one column in your Neon Postgres 'notes' table.

type Note struct {
	ID			int			`json:"id"`
	Company 	string		`json:"company"`
	Role		string		`json:"role"`
	Status		string		`json:"status"`
	JobUrl		string		`json:"job_url"`
	Content		string		`json:"content"`
	FoundIn		string		`json:"found_in"`
	CreatedAt	time.Time	`json:"created_at"`
}
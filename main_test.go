package main 

import (
	"encoding/json"
	"testing"
)

func TestNoteJSONSerialization(t *testing.T) {
	job := Note{
		ID:      1,
		Company: "GoTo",
		Role:    "Backend Go Engineer",
		Status:  "Applied",
		FoundIn: "LinkedIn",
		JobUrl:  "https://example.com",
		Content: "Submitted via career portal",
	}

	bytes, err := json.Marshal(job)
	if err != nil {
		t.Fatalf("expected no error marshaling Note, got %v", err)
	}

	var decode Note 
	if err := json.Unmarshal(bytes, &decode); err != nil {
		t.Fatalf("expected no error unmarshaling Note, got %v", err)
	}

	if decode.Company != "GoTo" || decode.Status != "Applied" {
		t.Errorf("unexpected decoded values: got %+v", decode)
	}
}
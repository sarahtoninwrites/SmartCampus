package main

import (
	"database/sql"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
)

type Payment struct {
	ID       string  `json:"id"`
	Amount   float64 `json:"amount"`
	Currency string  `json:"currency"`
	Status   string  `json:"status"`
	StudentID string `json:"student_id"`
	CourseID  string `json:"course_id"`
	CreatedAt time.Time `json:"created_at"`
}

type PaymentRequest struct {
	Amount    float64 `json:"amount"`
	Currency  string  `json:"currency"`
	StudentID string  `json:"student_id"`
	CourseID  string  `json:"course_id"`
}

func CORSMiddleware() gin.HandlerFunc {
	return gin.HandlerFunc(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})
}

var db *sql.DB

func initDB() {
	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		databaseURL = "postgres://user:password@localhost:5432/smartcampus_db?sslmode=disable"
	}
	// Add sslmode=disable if not present
	if !strings.Contains(databaseURL, "sslmode=") {
		if strings.Contains(databaseURL, "?") {
			databaseURL += "&sslmode=disable"
		} else {
			databaseURL += "?sslmode=disable"
		}
	}

	var err error
	db, err = sql.Open("postgres", databaseURL)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Retry connection with backoff
	for i := 0; i < 30; i++ {
		if err = db.Ping(); err == nil {
			log.Println("Connected to database successfully")
			return
		}
		log.Printf("Failed to ping database (attempt %d/30): %v", i+1, err)
		time.Sleep(2 * time.Second)
	}
	
	log.Fatal("Failed to connect to database after 30 attempts:", err)
}

func main() {
	initDB()
	defer db.Close()

	r := gin.Default()
	r.Use(CORSMiddleware())

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "healthy",
			"service": "payment-service",
		})
	})

	r.POST("/payments", func(c *gin.Context) {
		var req PaymentRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		var payment Payment
		err := db.QueryRow(`
			INSERT INTO payment.payments (amount, currency, status, student_id, course_id, created_at) 
			VALUES ($1, $2, $3, $4, $5, $6) 
			RETURNING id, amount, currency, status, student_id, course_id, created_at`,
			req.Amount, req.Currency, "completed", req.StudentID, req.CourseID, time.Now()).
			Scan(&payment.ID, &payment.Amount, &payment.Currency, &payment.Status, 
				 &payment.StudentID, &payment.CourseID, &payment.CreatedAt)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create payment: " + err.Error()})
			return
		}

		c.JSON(http.StatusCreated, payment)
	})

	r.GET("/payments/:id", func(c *gin.Context) {
		id := c.Param("id")
		var payment Payment
		
		err := db.QueryRow(`
			SELECT id, amount, currency, status, student_id, course_id, created_at 
			FROM payment.payments WHERE id = $1`, id).
			Scan(&payment.ID, &payment.Amount, &payment.Currency, &payment.Status,
				 &payment.StudentID, &payment.CourseID, &payment.CreatedAt)

		if err != nil {
			if err == sql.ErrNoRows {
				c.JSON(http.StatusNotFound, gin.H{"error": "Payment not found"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error: " + err.Error()})
			}
			return
		}

		c.JSON(http.StatusOK, payment)
	})

	r.GET("/payments", func(c *gin.Context) {
		rows, err := db.Query(`
			SELECT id, amount, currency, status, student_id, course_id, created_at 
			FROM payment.payments ORDER BY created_at DESC`)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error: " + err.Error()})
			return
		}
		defer rows.Close()

		var payments []Payment
		for rows.Next() {
			var payment Payment
			err := rows.Scan(&payment.ID, &payment.Amount, &payment.Currency, &payment.Status,
							&payment.StudentID, &payment.CourseID, &payment.CreatedAt)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Scan error: " + err.Error()})
				return
			}
			payments = append(payments, payment)
		}

		c.JSON(http.StatusOK, payments)
	})

	r.Run(":8080")
}
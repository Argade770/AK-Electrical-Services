import BookService from "./BookService";
import "./LoginBookService.css";

export default function LoginBookService() {
  return (
    <main className="login-book-page">
      <section className="booking-section">
        <BookService />
      </section>
    </main>
  );
}
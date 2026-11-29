import { useState } from "react";

import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import Offer from "../components/Offer";
import Products from "../components/Products";

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState([]);

  // Add Product To Cart
  function handleAddCart(product) {
    setCart((current) => [...current, product]);

    alert(`${product} added to cart!`);
  }

  // Search Products
  function handleSearch(value) {
    setSearchTerm(value);

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth"
    });
  }

  // Show Cart
  function handleShowCart() {
    if (cart.length > 0) {
      alert("Your Cart:\n" + cart.join("\n"));
    } else {
      alert("Your cart is empty!");
    }
  }

  return (
    <>
      <Navbar
        cartCount={cart.length}
        onSearch={handleSearch}
        onShowCart={handleShowCart}
      />

      <Hero />

      <Categories />

      <Offer />

      <Products
        searchTerm={searchTerm}
        onAddCart={handleAddCart}
      />
    </>
  );
}
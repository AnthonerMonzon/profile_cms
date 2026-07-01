<template>
  <div id="app">
    <nav class="navbar">
      <div class="nav-brand">
        <h1>Admin Panel</h1>
      </div>
      <div class="nav-links">
        <router-link to="/users">Users</router-link>
        <router-link to="/profiles">Profiles</router-link>
        <div class="dropdown">
          <span class="dropdown-trigger">CV Data</span>
          <div class="dropdown-menu">
            <router-link to="/cv-data">All Tables</router-link>
            <router-link to="/work-experiences">Work Experience</router-link>
            <router-link to="/education">Education</router-link>
            <router-link to="/skills">Skills</router-link>
            <router-link to="/certifications">Certifications</router-link>
            <router-link to="/projects">Projects</router-link>
            <router-link to="/languages">Languages</router-link>
          </div>
        </div>
        <router-link to="/profile">My Profile</router-link>
        <button @click="logout" class="logout-btn">Logout</button>
      </div>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script>
import { useAuthStore } from "./stores/auth";

export default {
  name: "App",
  setup() {
    const authStore = useAuthStore();

    const logout = () => {
      authStore.logout();
    };

    return { logout };
  },
};
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f5f5f5;
}

.navbar {
  background-color: #2c3e50;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-brand h1 {
  font-size: 1.5rem;
}

.nav-links {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.nav-links a {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  background-color: #34495e;
}

.logout-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.logout-btn:hover {
  background-color: #c0392b;
}

.dropdown {
  position: relative;
}

.dropdown-trigger {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  display: block;
  transition: background-color 0.3s;
}

.dropdown:hover .dropdown-trigger,
.dropdown:hover .dropdown-menu {
  background-color: #34495e;
}

.dropdown-menu {
  display: none;
  position: absolute;
  top: 100%;
  left: 0;
  background-color: #2c3e50;
  min-width: 200px;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  padding: 0.5rem 0;
  z-index: 1000;
}

.dropdown:hover .dropdown-menu {
  display: block;
}

.dropdown-menu a {
  display: block;
  padding: 0.5rem 1rem;
  color: white;
  text-decoration: none;
  border-radius: 0;
  white-space: nowrap;
}

.dropdown-menu a:hover,
.dropdown-menu a.router-link-active {
  background-color: #34495e;
}

.main-content {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}
</style>

import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

const routes = [
  {
    path: "/",
    redirect: "/users",
  },
  {
    path: "/users",
    name: "Users",
    component: () => import("../views/Users.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/users/create",
    name: "CreateUser",
    component: () => import("../views/UserForm.vue"),
    meta: { requiresAuth: true, requiresSuperAdmin: true },
  },
  {
    path: "/users/:id/edit",
    name: "EditUser",
    component: () => import("../views/UserForm.vue"),
    meta: { requiresAuth: true, requiresSuperAdmin: true },
  },
  {
    path: "/profile",
    name: "Profile",
    component: () => import("../views/Profile.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/profiles",
    name: "Profiles",
    component: () => import("../views/Profiles.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/profiles/create",
    name: "CreateProfile",
    component: () => import("../views/ProfileForm.vue"),
    meta: { requiresAuth: true, requiresEditor: true },
  },
  {
    path: "/profiles/:id",
    name: "ProfileDetail",
    component: () => import("../views/ProfileDetail.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/profiles/:id/edit",
    name: "EditProfile",
    component: () => import("../views/ProfileForm.vue"),
    meta: { requiresAuth: true, requiresEditor: true },
  },
  {
    path: "/cv-data",
    name: "CvData",
    component: () => import("../views/CvData.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/work-experiences",
    name: "WorkExperiencesCrud",
    component: () => import("../views/CrudView.vue"),
    props: { section: "workExperience" },
    meta: { requiresAuth: true },
  },
  {
    path: "/education",
    name: "EducationCrud",
    component: () => import("../views/CrudView.vue"),
    props: { section: "education" },
    meta: { requiresAuth: true },
  },
  {
    path: "/skills",
    name: "SkillsCrud",
    component: () => import("../views/CrudView.vue"),
    props: { section: "skills" },
    meta: { requiresAuth: true },
  },
  {
    path: "/certifications",
    name: "CertificationsCrud",
    component: () => import("../views/CrudView.vue"),
    props: { section: "certifications" },
    meta: { requiresAuth: true },
  },
  {
    path: "/projects",
    name: "ProjectsCrud",
    component: () => import("../views/CrudView.vue"),
    props: { section: "projects" },
    meta: { requiresAuth: true },
  },
  {
    path: "/languages",
    name: "LanguagesCrud",
    component: () => import("../views/CrudView.vue"),
    props: { section: "languages" },
    meta: { requiresAuth: true },
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/Login.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  const isEditor = authStore.isSuperAdmin || authStore.isEditor;

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next("/login");
  } else if (to.meta.requiresSuperAdmin && !authStore.isSuperAdmin) {
    next("/users");
  } else if (to.meta.requiresEditor && !isEditor) {
    next("/profiles");
  } else {
    next();
  }
});

export default router;

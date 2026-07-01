<template>
  <div class="profile-form-container">
    <h2>{{ isEdit ? "Edit Profile" : "Create Profile" }}</h2>

    <form @submit.prevent="handleSubmit" class="profile-form">
      <div class="form-row">
        <div class="form-group">
          <label for="firstName">First Name *</label>
          <input
            id="firstName"
            v-model="formData.first_name"
            type="text"
            required
            placeholder="Enter first name"
          />
        </div>

        <div class="form-group">
          <label for="lastName">Last Name *</label>
          <input
            id="lastName"
            v-model="formData.last_name"
            type="text"
            required
            placeholder="Enter last name"
          />
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="formData.email"
            type="email"
            placeholder="Enter email"
          />
        </div>

        <div class="form-group">
          <label for="phone">Phone</label>
          <input
            id="phone"
            v-model="formData.phone"
            type="text"
            placeholder="Enter phone"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="headline">Headline</label>
        <input
          id="headline"
          v-model="formData.headline"
          type="text"
          placeholder="e.g. Senior Software Engineer"
        />
      </div>

      <div class="form-group">
        <label for="summary">Summary</label>
        <WysiwygEditor
          v-model="formData.summary"
          placeholder="Enter professional summary"
        />
      </div>

      <div class="form-group">
        <label for="location">Location</label>
        <input
          id="location"
          v-model="formData.location"
          type="text"
          placeholder="e.g. New York, NY"
        />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="website">Website</label>
          <input
            id="website"
            v-model="formData.website"
            type="url"
            placeholder="https://example.com"
          />
        </div>

        <div class="form-group">
          <label for="linkedin">LinkedIn</label>
          <input
            id="linkedin"
            v-model="formData.linkedin_url"
            type="url"
            placeholder="https://linkedin.com/in/..."
          />
        </div>
      </div>

      <div class="form-group">
        <label for="github">GitHub</label>
        <input
          id="github"
          v-model="formData.github_url"
          type="url"
          placeholder="https://github.com/..."
        />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="dateOfBirth">Date of Birth</label>
          <input
            id="dateOfBirth"
            v-model="formData.date_of_birth"
            type="date"
          />
        </div>

        <div class="form-group">
          <label for="user">Linked User</label>
          <select id="user" v-model="formData.user">
            <option :value="null">None</option>
            <option
              v-for="user in usersStore.users"
              :key="user.id"
              :value="user.id"
            >
              {{ user.username }}
            </option>
          </select>
        </div>
      </div>

      <div class="form-actions">
        <button type="button" @click="goBack" class="cancel-btn">Cancel</button>
        <button type="submit" :disabled="loading" class="submit-btn">
          {{ loading ? "Saving..." : isEdit ? "Update" : "Create" }}
        </button>
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useProfilesStore } from "../stores/profiles";
import { useUsersStore } from "../stores/users";
import WysiwygEditor from "../components/WysiwygEditor.vue";

const router = useRouter();
const route = useRoute();
const profilesStore = useProfilesStore();
const usersStore = useUsersStore();

const isEdit = computed(() => !!route.params.id);
const profileId = computed(() => route.params.id);

const formData = ref({
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  headline: "",
  summary: "",
  location: "",
  website: "",
  linkedin_url: "",
  github_url: "",
  date_of_birth: "",
  user: null,
});

const loading = ref(false);
const error = ref("");

onMounted(async () => {
  await usersStore.fetchUsers();

  if (isEdit.value) {
    try {
      const profile = profilesStore.profiles.find(
        (p) => p.id === parseInt(profileId.value),
      );
      if (profile) {
        populateForm(profile);
      } else {
        const fetched = await profilesStore.fetchProfile(profileId.value);
        populateForm(fetched);
      }
    } catch (err) {
      error.value = "Failed to load profile data";
    }
  }
});

const populateForm = (profile) => {
  formData.value = {
    first_name: profile.first_name || "",
    last_name: profile.last_name || "",
    email: profile.email || "",
    phone: profile.phone || "",
    headline: profile.headline || "",
    summary: profile.summary || "",
    location: profile.location || "",
    website: profile.website || "",
    linkedin_url: profile.linkedin_url || "",
    github_url: profile.github_url || "",
    date_of_birth: profile.date_of_birth || "",
    user: profile.user || null,
  };
};

const handleSubmit = async () => {
  loading.value = true;
  error.value = "";

  try {
    const payload = { ...formData.value };
    if (!payload.user) delete payload.user;

    if (isEdit.value) {
      await profilesStore.updateProfile(profileId.value, payload);
    } else {
      await profilesStore.createProfile(payload);
    }
    router.push("/profiles");
  } catch (err) {
    error.value = err.response?.data?.detail || "Operation failed";
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push("/profiles");
};
</script>

<style scoped>
.profile-form-container {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-width: 800px;
  margin: 0 auto;
}

.profile-form-container h2 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 500;
  color: #34495e;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
}

.form-group textarea {
  resize: vertical;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.cancel-btn {
  flex: 1;
  padding: 0.75rem;
  background-color: #95a5a6;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.3s;
}

.cancel-btn:hover {
  background-color: #7f8c8d;
}

.submit-btn {
  flex: 1;
  padding: 0.75rem;
  background-color: #667eea;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.3s;
}

.submit-btn:hover:not(:disabled) {
  background-color: #5568d3;
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  color: #e74c3c;
  padding: 1rem;
  background-color: #fadbd8;
  border-radius: 4px;
  margin-top: 1rem;
}
</style>

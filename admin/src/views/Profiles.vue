<template>
  <div class="profiles-container">
    <div class="profiles-header">
      <h2>Profile CRM</h2>
      <button
        v-if="authStore.isSuperAdmin || authStore.isEditor"
        @click="goToCreate"
        class="create-btn"
      >
        + Create Profile
      </button>
    </div>

    <div v-if="profilesStore.loading" class="loading">Loading profiles...</div>

    <div v-else-if="profilesStore.error" class="error">
      {{ profilesStore.error }}
    </div>

    <div v-else class="profiles-table">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Headline</th>
            <th>Location</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="profile in profilesStore.profiles" :key="profile.id">
            <td>{{ profile.full_name }}</td>
            <td>{{ profile.email }}</td>
            <td>{{ profile.headline }}</td>
            <td>{{ profile.location }}</td>
            <td class="actions">
              <button @click="goToDetail(profile.id)" class="view-btn">
                View
              </button>
              <button
                v-if="authStore.isSuperAdmin || authStore.isEditor"
                @click="goToEdit(profile.id)"
                class="edit-btn"
              >
                Edit
              </button>
              <button
                v-if="authStore.isSuperAdmin || authStore.isEditor"
                @click="confirmDelete(profile)"
                class="delete-btn"
              >
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="profilesStore.profiles.length === 0" class="no-profiles">
        No profiles found.
      </div>
    </div>

    <div v-if="showDeleteModal" class="modal-overlay" @click="closeModal">
      <div class="modal" @click.stop>
        <h3>Confirm Delete</h3>
        <p>
          Are you sure you want to delete profile "{{
            profileToDelete?.full_name
          }}"?
        </p>
        <div class="modal-actions">
          <button @click="closeModal" class="cancel-btn">Cancel</button>
          <button @click="handleDelete" class="confirm-delete-btn">
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useProfilesStore } from "../stores/profiles";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const profilesStore = useProfilesStore();
const authStore = useAuthStore();

const showDeleteModal = ref(false);
const profileToDelete = ref(null);

onMounted(() => {
  profilesStore.fetchProfiles();
});

const goToCreate = () => {
  router.push("/profiles/create");
};

const goToEdit = (id) => {
  router.push(`/profiles/${id}/edit`);
};

const goToDetail = (id) => {
  router.push(`/profiles/${id}`);
};

const confirmDelete = (profile) => {
  profileToDelete.value = profile;
  showDeleteModal.value = true;
};

const closeModal = () => {
  showDeleteModal.value = false;
  profileToDelete.value = null;
};

const handleDelete = async () => {
  try {
    await profilesStore.deleteProfile(profileToDelete.value.id);
    closeModal();
  } catch (error) {
    console.error("Delete failed:", error);
  }
};
</script>

<style scoped>
.profiles-container {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.profiles-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.profiles-header h2 {
  color: #2c3e50;
}

.create-btn {
  background-color: #27ae60;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.3s;
}

.create-btn:hover {
  background-color: #219150;
}

.loading,
.error,
.no-profiles {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
}

.error {
  color: #e74c3c;
}

.profiles-table table {
  width: 100%;
  border-collapse: collapse;
}

.profiles-table th,
.profiles-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #ecf0f1;
}

.profiles-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.view-btn {
  background-color: #7f8c8d;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background-color 0.3s;
}

.view-btn:hover {
  background-color: #616a6b;
}

.edit-btn {
  background-color: #3498db;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background-color 0.3s;
}

.edit-btn:hover {
  background-color: #2980b9;
}

.delete-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background-color 0.3s;
}

.delete-btn:hover {
  background-color: #c0392b;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  max-width: 400px;
  width: 90%;
}

.modal h3 {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.modal p {
  margin-bottom: 1.5rem;
  color: #34495e;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.cancel-btn {
  background-color: #95a5a6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.cancel-btn:hover {
  background-color: #7f8c8d;
}

.confirm-delete-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.confirm-delete-btn:hover {
  background-color: #c0392b;
}
</style>

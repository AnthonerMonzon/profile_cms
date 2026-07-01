<template>
  <div class="crud-container">
    <div class="crud-header">
      <h2>{{ sectionConfig.title }}</h2>
      <button
        v-if="authStore.isSuperAdmin || authStore.isEditor"
        @click="openModal()"
        class="create-btn"
      >
        + Add {{ sectionConfig.title }}
      </button>
    </div>

    <p class="subtitle">
      Manage {{ sectionConfig.title.toLowerCase() }} entries
    </p>

    <div v-if="profilesStore.loading" class="loading">
      Loading {{ sectionConfig.title.toLowerCase() }}...
    </div>

    <div v-else-if="profilesStore.error" class="error">
      {{ profilesStore.error }}
    </div>

    <table v-else-if="items.length > 0">
      <thead>
        <tr>
          <th>Profile</th>
          <th v-for="col in sectionConfig.columns" :key="col.key">
            {{ col.label }}
          </th>
          <th v-if="authStore.isSuperAdmin || authStore.isEditor">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>{{ getProfileName(item.profile) }}</td>
          <td v-for="col in sectionConfig.columns" :key="col.key">
            {{ formatValue(item, col.key) }}
          </td>
          <td
            v-if="authStore.isSuperAdmin || authStore.isEditor"
            class="actions"
          >
            <button @click="openModal(item)" class="edit-btn">Edit</button>
            <button @click="deleteItem(item)" class="delete-btn">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-else class="empty">
      No {{ sectionConfig.title.toLowerCase() }} entries found.
    </div>

    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal" @click.stop>
        <h3>{{ editingItem ? "Edit" : "Add" }} {{ sectionConfig.title }}</h3>

        <form @submit.prevent="saveItem" class="modal-form">
          <div class="form-group">
            <label>Profile *</label>
            <select v-model="modalForm.profile" required>
              <option
                v-for="profile in profilesStore.profiles"
                :key="profile.id"
                :value="profile.id"
              >
                {{ profile.full_name }}
              </option>
            </select>
          </div>

          <div
            v-for="field in sectionConfig.fields"
            :key="field.key"
            class="form-group"
            :class="{ checkbox: field.type === 'checkbox' }"
          >
            <label>{{ field.label }}</label>
            <input
              v-if="
                field.type === 'text' ||
                field.type === 'url' ||
                field.type === 'date'
              "
              v-model="modalForm[field.key]"
              :type="field.type"
              :required="field.required"
            />
            <select
              v-else-if="field.type === 'select'"
              v-model="modalForm[field.key]"
            >
              <option
                v-for="option in field.options"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
            <WysiwygEditor
              v-else-if="field.type === 'wysiwyg'"
              v-model="modalForm[field.key]"
              :placeholder="field.placeholder || 'Enter description...'"
            />
            <textarea
              v-else-if="field.type === 'textarea'"
              v-model="modalForm[field.key]"
              rows="3"
            ></textarea>
            <label v-else-if="field.type === 'checkbox'" class="checkbox-label">
              <input v-model="modalForm[field.key]" type="checkbox" />
              {{ field.checkboxLabel || field.label }}
            </label>
          </div>

          <div class="modal-actions">
            <button type="button" @click="closeModal" class="cancel-btn">
              Cancel
            </button>
            <button
              type="submit"
              :disabled="profilesStore.loading"
              class="submit-btn"
            >
              {{ profilesStore.loading ? "Saving..." : "Save" }}
            </button>
          </div>

          <div v-if="profilesStore.error" class="error-message">
            {{ profilesStore.error }}
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useProfilesStore } from "../stores/profiles";
import { useAuthStore } from "../stores/auth";
import WysiwygEditor from "../components/WysiwygEditor.vue";

const props = defineProps({
  section: {
    type: String,
    required: true,
  },
});

const route = useRoute();
const profilesStore = useProfilesStore();
const authStore = useAuthStore();

const showModal = ref(false);
const editingItem = ref(null);
const modalForm = ref({});

const proficiencyOptions = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
  { value: "EXPERT", label: "Expert" },
];

const languageProficiencyOptions = [
  { value: "ELEMENTARY", label: "Elementary" },
  { value: "LIMITED_WORKING", label: "Limited Working" },
  { value: "PROFESSIONAL_WORKING", label: "Professional Working" },
  { value: "FULL_PROFESSIONAL", label: "Full Professional" },
  { value: "NATIVE", label: "Native / Bilingual" },
];

const sectionConfigs = {
  workExperience: {
    title: "Work Experience",
    columns: [
      { key: "job_title", label: "Title" },
      { key: "company_name", label: "Company" },
      { key: "location", label: "Location" },
      { key: "period", label: "Period" },
    ],
    fields: [
      { key: "job_title", label: "Job Title *", type: "text", required: true },
      { key: "company_name", label: "Company *", type: "text", required: true },
      { key: "location", label: "Location", type: "text" },
      { key: "start_date", label: "Start Date", type: "date" },
      { key: "end_date", label: "End Date", type: "date" },
      {
        key: "is_current",
        label: "Current Position",
        type: "checkbox",
        checkboxLabel: "Current position",
      },
      { key: "description", label: "Description", type: "wysiwyg" },
      { key: "achievements", label: "Achievements", type: "wysiwyg" },
    ],
  },
  education: {
    title: "Education",
    columns: [
      { key: "institution", label: "Institution" },
      { key: "degree", label: "Degree" },
      { key: "field_of_study", label: "Field" },
      { key: "period", label: "Period" },
    ],
    fields: [
      {
        key: "institution",
        label: "Institution *",
        type: "text",
        required: true,
      },
      { key: "degree", label: "Degree", type: "text" },
      { key: "field_of_study", label: "Field of Study", type: "text" },
      { key: "start_date", label: "Start Date", type: "date" },
      { key: "end_date", label: "End Date", type: "date" },
      {
        key: "is_current",
        label: "Currently Studying",
        type: "checkbox",
        checkboxLabel: "Currently studying",
      },
      { key: "description", label: "Description", type: "wysiwyg" },
    ],
  },
  skills: {
    title: "Skills",
    columns: [
      { key: "name", label: "Skill" },
      { key: "category", label: "Category" },
      { key: "proficiency", label: "Level" },
    ],
    fields: [
      { key: "name", label: "Skill Name *", type: "text", required: true },
      { key: "category", label: "Category", type: "text" },
      {
        key: "proficiency",
        label: "Proficiency",
        type: "select",
        options: proficiencyOptions,
      },
    ],
  },
  certifications: {
    title: "Certifications",
    columns: [
      { key: "name", label: "Certification" },
      { key: "issuing_organization", label: "Issuer" },
      { key: "issue_date", label: "Issued" },
    ],
    fields: [
      {
        key: "name",
        label: "Certification Name *",
        type: "text",
        required: true,
      },
      {
        key: "issuing_organization",
        label: "Issuing Organization",
        type: "text",
      },
      { key: "issue_date", label: "Issue Date", type: "date" },
      { key: "expiration_date", label: "Expiration Date", type: "date" },
      { key: "credential_id", label: "Credential ID", type: "text" },
      { key: "credential_url", label: "Credential URL", type: "url" },
    ],
  },
  projects: {
    title: "Projects",
    columns: [
      { key: "name", label: "Project" },
      { key: "description", label: "Description" },
      { key: "period", label: "Period" },
    ],
    fields: [
      { key: "name", label: "Project Name *", type: "text", required: true },
      { key: "url", label: "URL", type: "url" },
      { key: "start_date", label: "Start Date", type: "date" },
      { key: "end_date", label: "End Date", type: "date" },
      {
        key: "is_current",
        label: "Ongoing",
        type: "checkbox",
        checkboxLabel: "Ongoing",
      },
      { key: "description", label: "Description", type: "wysiwyg" },
    ],
  },
  languages: {
    title: "Languages",
    columns: [
      { key: "language", label: "Language" },
      { key: "proficiency", label: "Proficiency" },
    ],
    fields: [
      { key: "language", label: "Language *", type: "text", required: true },
      {
        key: "proficiency",
        label: "Proficiency",
        type: "select",
        options: languageProficiencyOptions,
      },
    ],
  },
};

const sectionConfig = computed(() => sectionConfigs[props.section]);

const items = computed(() => profilesStore.sectionItems[props.section]);

onMounted(() => {
  profilesStore.fetchProfiles();
  profilesStore.fetchSectionItems(props.section);
});

watch(
  () => route.params.section || props.section,
  () => {
    profilesStore.fetchSectionItems(props.section);
  },
);

const getProfileName = (profileId) => {
  const profile = profilesStore.profiles.find((p) => p.id === profileId);
  return profile?.full_name || `Profile ${profileId}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "Present";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
  });
};

const formatValue = (item, key) => {
  if (key === "period") {
    const start = formatDate(item.start_date);
    const end = item.is_current ? "Present" : formatDate(item.end_date);
    return `${start} – ${end}`;
  }
  if (key === "description" && item[key]) {
    return item[key].length > 60
      ? item[key].substring(0, 60) + "..."
      : item[key];
  }
  if (key === "proficiency") {
    return item[key]?.replace(/_/g, " ") || "";
  }
  return item[key] || "";
};

const buildEmptyForm = () => {
  const form = { profile: null };
  sectionConfig.value.fields.forEach((field) => {
    form[field.key] =
      field.type === "checkbox"
        ? false
        : field.type === "select"
          ? field.options[0].value
          : "";
  });
  return form;
};

const openModal = (item = null) => {
  editingItem.value = item;
  modalForm.value = item ? { ...item } : buildEmptyForm();
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingItem.value = null;
  modalForm.value = {};
  profilesStore.error = null;
};

const saveItem = async () => {
  const payload = { ...modalForm.value };
  try {
    if (editingItem.value) {
      await profilesStore.updateRelatedItem(
        props.section,
        editingItem.value.id,
        payload,
      );
    } else {
      await profilesStore.createRelatedItem(
        props.section,
        payload.profile,
        payload,
      );
    }
    closeModal();
  } catch (error) {
    console.error("Save failed:", error);
  }
};

const deleteItem = async (item) => {
  if (!confirm("Are you sure you want to delete this item?")) return;
  try {
    await profilesStore.deleteRelatedItem(props.section, item.id);
  } catch (error) {
    console.error("Delete failed:", error);
  }
};
</script>

<style scoped>
.crud-container {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.crud-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.crud-header h2 {
  color: #2c3e50;
  margin: 0;
}

.subtitle {
  color: #7f8c8d;
  margin: 0 0 1.5rem 0;
}

.create-btn {
  background-color: #27ae60;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.create-btn:hover {
  background-color: #219150;
}

.loading,
.error,
.empty {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
}

.error {
  color: #e74c3c;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #ecf0f1;
}

th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.edit-btn {
  background-color: #3498db;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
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
  padding: 1rem;
}

.modal {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal h3 {
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.modal-form {
  display: flex;
  flex-direction: column;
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

.form-group.checkbox .checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.form-group.checkbox input {
  width: auto;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.modal-actions .cancel-btn,
.modal-actions .submit-btn {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.cancel-btn {
  background-color: #95a5a6;
  color: white;
}

.cancel-btn:hover {
  background-color: #7f8c8d;
}

.submit-btn {
  background-color: #667eea;
  color: white;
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
}
</style>

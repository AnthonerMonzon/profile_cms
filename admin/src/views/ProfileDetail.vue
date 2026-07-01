<template>
  <div class="profile-detail-container">
    <div v-if="profilesStore.loading" class="loading">Loading profile...</div>

    <div v-else-if="profilesStore.error" class="error">
      {{ profilesStore.error }}
    </div>

    <template v-else-if="profile">
      <div class="profile-header">
        <div class="header-actions">
          <button @click="goBack" class="back-btn">← Back</button>
          <button
            v-if="authStore.isSuperAdmin || authStore.isEditor"
            @click="goToEdit"
            class="edit-btn"
          >
            Edit Profile
          </button>
        </div>

        <div class="profile-title">
          <div class="avatar">
            {{ profile.first_name?.charAt(0).toUpperCase() || "?" }}
          </div>
          <div class="title-info">
            <h2>{{ profile.full_name }}</h2>
            <p v-if="profile.headline" class="headline">
              {{ profile.headline }}
            </p>
            <p class="meta">
              <span v-if="profile.location">{{ profile.location }}</span>
              <span v-if="profile.email">{{ profile.email }}</span>
              <span v-if="profile.phone">{{ profile.phone }}</span>
            </p>
          </div>
        </div>

        <p v-if="profile.summary" class="summary">{{ profile.summary }}</p>

        <div
          class="links"
          v-if="profile.website || profile.linkedin_url || profile.github_url"
        >
          <a v-if="profile.website" :href="profile.website" target="_blank"
            >Website</a
          >
          <a
            v-if="profile.linkedin_url"
            :href="profile.linkedin_url"
            target="_blank"
            >LinkedIn</a
          >
          <a
            v-if="profile.github_url"
            :href="profile.github_url"
            target="_blank"
            >GitHub</a
          >
        </div>
      </div>

      <div class="cv-sections">
        <cv-section
          title="Work Experience"
          :items="profile.work_experiences"
          section-key="workExperience"
          :columns="[
            { key: 'job_title', label: 'Title' },
            { key: 'company_name', label: 'Company' },
            { key: 'location', label: 'Location' },
            { key: 'period', label: 'Period' },
          ]"
          @add="openModal('workExperience')"
          @edit="openModal('workExperience', $event)"
          @delete="deleteItem('workExperience', $event)"
        />

        <cv-section
          title="Education"
          :items="profile.education"
          section-key="education"
          :columns="[
            { key: 'institution', label: 'Institution' },
            { key: 'degree', label: 'Degree' },
            { key: 'field_of_study', label: 'Field' },
            { key: 'period', label: 'Period' },
          ]"
          @add="openModal('education')"
          @edit="openModal('education', $event)"
          @delete="deleteItem('education', $event)"
        />

        <cv-section
          title="Skills"
          :items="profile.skills"
          section-key="skills"
          :columns="[
            { key: 'name', label: 'Skill' },
            { key: 'category', label: 'Category' },
            { key: 'proficiency', label: 'Level' },
          ]"
          @add="openModal('skills')"
          @edit="openModal('skills', $event)"
          @delete="deleteItem('skills', $event)"
        />

        <cv-section
          title="Certifications"
          :items="profile.certifications"
          section-key="certifications"
          :columns="[
            { key: 'name', label: 'Certification' },
            { key: 'issuing_organization', label: 'Issuer' },
            { key: 'issue_date', label: 'Issued' },
          ]"
          @add="openModal('certifications')"
          @edit="openModal('certifications', $event)"
          @delete="deleteItem('certifications', $event)"
        />

        <cv-section
          title="Projects"
          :items="profile.projects"
          section-key="projects"
          :columns="[
            { key: 'name', label: 'Project' },
            { key: 'description', label: 'Description' },
            { key: 'period', label: 'Period' },
          ]"
          @add="openModal('projects')"
          @edit="openModal('projects', $event)"
          @delete="deleteItem('projects', $event)"
        />

        <cv-section
          title="Languages"
          :items="profile.languages"
          section-key="languages"
          :columns="[
            { key: 'language', label: 'Language' },
            { key: 'proficiency', label: 'Proficiency' },
          ]"
          @add="openModal('languages')"
          @edit="openModal('languages', $event)"
          @delete="deleteItem('languages', $event)"
        />
      </div>
    </template>

    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal" @click.stop>
        <h3>{{ editingItem ? "Edit" : "Add" }} {{ sectionTitle }}</h3>

        <form @submit.prevent="saveItem" class="modal-form">
          <!-- Work Experience Form -->
          <template v-if="activeSection === 'workExperience'">
            <div class="form-group">
              <label>Job Title *</label>
              <input v-model="modalForm.job_title" type="text" required />
            </div>
            <div class="form-group">
              <label>Company *</label>
              <input v-model="modalForm.company_name" type="text" required />
            </div>
            <div class="form-group">
              <label>Location</label>
              <input v-model="modalForm.location" type="text" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Start Date</label>
                <input v-model="modalForm.start_date" type="date" />
              </div>
              <div class="form-group">
                <label>End Date</label>
                <input v-model="modalForm.end_date" type="date" />
              </div>
            </div>
            <div class="form-group checkbox">
              <label>
                <input v-model="modalForm.is_current" type="checkbox" />
                Current position
              </label>
            </div>
            <div class="form-group">
              <label>Description</label>
              <WysiwygEditor
                v-model="modalForm.description"
                placeholder="Enter job description..."
              />
            </div>
            <div class="form-group">
              <label>Achievements</label>
              <WysiwygEditor
                v-model="modalForm.achievements"
                placeholder="Enter achievements..."
              />
            </div>
          </template>

          <!-- Education Form -->
          <template v-if="activeSection === 'education'">
            <div class="form-group">
              <label>Institution *</label>
              <input v-model="modalForm.institution" type="text" required />
            </div>
            <div class="form-group">
              <label>Degree</label>
              <input v-model="modalForm.degree" type="text" />
            </div>
            <div class="form-group">
              <label>Field of Study</label>
              <input v-model="modalForm.field_of_study" type="text" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Start Date</label>
                <input v-model="modalForm.start_date" type="date" />
              </div>
              <div class="form-group">
                <label>End Date</label>
                <input v-model="modalForm.end_date" type="date" />
              </div>
            </div>
            <div class="form-group checkbox">
              <label>
                <input v-model="modalForm.is_current" type="checkbox" />
                Currently studying
              </label>
            </div>
            <div class="form-group">
              <label>Description</label>
              <WysiwygEditor
                v-model="modalForm.description"
                placeholder="Enter education description..."
              />
            </div>
          </template>

          <!-- Skills Form -->
          <template v-if="activeSection === 'skills'">
            <div class="form-group">
              <label>Skill Name *</label>
              <input v-model="modalForm.name" type="text" required />
            </div>
            <div class="form-group">
              <label>Category</label>
              <input
                v-model="modalForm.category"
                type="text"
                placeholder="e.g. Programming, Design"
              />
            </div>
            <div class="form-group">
              <label>Proficiency</label>
              <select v-model="modalForm.proficiency">
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="EXPERT">Expert</option>
              </select>
            </div>
          </template>

          <!-- Certifications Form -->
          <template v-if="activeSection === 'certifications'">
            <div class="form-group">
              <label>Certification Name *</label>
              <input v-model="modalForm.name" type="text" required />
            </div>
            <div class="form-group">
              <label>Issuing Organization</label>
              <input v-model="modalForm.issuing_organization" type="text" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Issue Date</label>
                <input v-model="modalForm.issue_date" type="date" />
              </div>
              <div class="form-group">
                <label>Expiration Date</label>
                <input v-model="modalForm.expiration_date" type="date" />
              </div>
            </div>
            <div class="form-group">
              <label>Credential ID</label>
              <input v-model="modalForm.credential_id" type="text" />
            </div>
            <div class="form-group">
              <label>Credential URL</label>
              <input v-model="modalForm.credential_url" type="url" />
            </div>
          </template>

          <!-- Projects Form -->
          <template v-if="activeSection === 'projects'">
            <div class="form-group">
              <label>Project Name *</label>
              <input v-model="modalForm.name" type="text" required />
            </div>
            <div class="form-group">
              <label>URL</label>
              <input v-model="modalForm.url" type="url" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Start Date</label>
                <input v-model="modalForm.start_date" type="date" />
              </div>
              <div class="form-group">
                <label>End Date</label>
                <input v-model="modalForm.end_date" type="date" />
              </div>
            </div>
            <div class="form-group checkbox">
              <label>
                <input v-model="modalForm.is_current" type="checkbox" />
                Ongoing
              </label>
            </div>
            <div class="form-group">
              <label>Description</label>
              <WysiwygEditor
                v-model="modalForm.description"
                placeholder="Enter project description..."
              />
            </div>
          </template>

          <!-- Languages Form -->
          <template v-if="activeSection === 'languages'">
            <div class="form-group">
              <label>Language *</label>
              <input v-model="modalForm.language" type="text" required />
            </div>
            <div class="form-group">
              <label>Proficiency</label>
              <select v-model="modalForm.proficiency">
                <option value="ELEMENTARY">Elementary</option>
                <option value="LIMITED_WORKING">Limited Working</option>
                <option value="PROFESSIONAL_WORKING">
                  Professional Working
                </option>
                <option value="FULL_PROFESSIONAL">Full Professional</option>
                <option value="NATIVE">Native / Bilingual</option>
              </select>
            </div>
          </template>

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
import { ref, onMounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import CvSection from "../components/CvSection.vue";
import WysiwygEditor from "../components/WysiwygEditor.vue";
import { useProfilesStore } from "../stores/profiles";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const route = useRoute();
const profilesStore = useProfilesStore();
const authStore = useAuthStore();

const profileId = computed(() => route.params.id);
const profile = computed(() => profilesStore.currentProfile);

const showModal = ref(false);
const activeSection = ref(null);
const editingItem = ref(null);
const modalForm = ref({});

const sectionTitles = {
  workExperience: "Work Experience",
  education: "Education",
  skills: "Skill",
  certifications: "Certification",
  projects: "Project",
  languages: "Language",
};

const sectionTitle = computed(() => sectionTitles[activeSection.value] || "");

const emptyForms = {
  workExperience: {
    job_title: "",
    company_name: "",
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
    achievements: "",
  },
  education: {
    institution: "",
    degree: "",
    field_of_study: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
  },
  skills: {
    name: "",
    category: "",
    proficiency: "INTERMEDIATE",
  },
  certifications: {
    name: "",
    issuing_organization: "",
    issue_date: "",
    expiration_date: "",
    credential_id: "",
    credential_url: "",
  },
  projects: {
    name: "",
    url: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
  },
  languages: {
    language: "",
    proficiency: "PROFESSIONAL_WORKING",
  },
};

onMounted(() => {
  profilesStore.fetchProfile(profileId.value);
});

const goBack = () => {
  router.push("/profiles");
};

const goToEdit = () => {
  router.push(`/profiles/${profileId.value}/edit`);
};

const openModal = (section, item = null) => {
  activeSection.value = section;
  editingItem.value = item;
  modalForm.value = item ? { ...item } : { ...emptyForms[section] };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingItem.value = null;
  activeSection.value = null;
  modalForm.value = {};
  profilesStore.error = null;
};

const saveItem = async () => {
  const payload = { ...modalForm.value };

  try {
    if (editingItem.value) {
      await profilesStore.updateRelatedItem(
        activeSection.value,
        editingItem.value.id,
        payload,
      );
    } else {
      await profilesStore.createRelatedItem(
        activeSection.value,
        profileId.value,
        payload,
      );
    }
    closeModal();
  } catch (error) {
    console.error("Save failed:", error);
  }
};

const deleteItem = async (section, item) => {
  if (!confirm("Are you sure you want to delete this item?")) return;
  try {
    await profilesStore.deleteRelatedItem(section, item.id);
  } catch (error) {
    console.error("Delete failed:", error);
  }
};
</script>

<style scoped>
.profile-detail-container {
  max-width: 1000px;
  margin: 0 auto;
}

.loading,
.error {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
}

.error {
  color: #e74c3c;
}

.profile-header {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 1.5rem;
}

.header-actions {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.back-btn {
  background-color: #95a5a6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.back-btn:hover {
  background-color: #7f8c8d;
}

.profile-title {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.avatar {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
  color: white;
}

.title-info h2 {
  color: #2c3e50;
  margin: 0 0 0.25rem 0;
}

.headline {
  color: #667eea;
  font-weight: 500;
  margin: 0 0 0.5rem 0;
}

.meta {
  color: #7f8c8d;
  margin: 0;
}

.meta span {
  margin-right: 1rem;
}

.summary {
  color: #34495e;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.links {
  display: flex;
  gap: 1rem;
}

.links a {
  color: #3498db;
  text-decoration: none;
}

.links a:hover {
  text-decoration: underline;
}

.cv-sections {
  margin-top: 1.5rem;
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

.form-group.checkbox label {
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

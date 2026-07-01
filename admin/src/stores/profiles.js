import { defineStore } from "pinia";
import { ref } from "vue";
import axios from "axios";
import { useAuthStore } from "./auth";

const API_SECTIONS = {
  workExperience: "work-experiences",
  education: "education",
  skills: "skills",
  certifications: "certifications",
  projects: "projects",
  languages: "languages",
};

export const useProfilesStore = defineStore("profiles", () => {
  const profiles = ref([]);
  const currentProfile = ref(null);
  const sectionItems = ref({
    workExperience: [],
    education: [],
    skills: [],
    certifications: [],
    projects: [],
    languages: [],
  });
  const loading = ref(false);
  const error = ref(null);

  const authStore = useAuthStore();

  const api = axios.create({
    baseURL: "http://localhost:8000/api",
    headers: {
      "Content-Type": "application/json",
    },
  });

  api.interceptors.request.use((config) => {
    if (authStore.token) {
      config.headers.Authorization = `Token ${authStore.token}`;
    }
    return config;
  });

  const normalizeDateFields = (data) => {
    const normalized = { ...data };
    const dateFields = [
      "date_of_birth",
      "start_date",
      "end_date",
      "issue_date",
      "expiration_date",
    ];
    dateFields.forEach((field) => {
      if (normalized[field] === "") {
        normalized[field] = null;
      }
    });
    return normalized;
  };

  const fetchProfiles = async () => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get("/profiles/");
      profiles.value = response.data;
    } catch (err) {
      error.value = err.response?.data?.detail || "Failed to fetch profiles";
      console.error("Fetch profiles error:", err);
    } finally {
      loading.value = false;
    }
  };

  const fetchProfile = async (id) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/profiles/${id}/`);
      currentProfile.value = response.data;
      return response.data;
    } catch (err) {
      error.value = err.response?.data?.detail || "Failed to fetch profile";
      console.error("Fetch profile error:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const createProfile = async (profileData) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.post(
        "/profiles/",
        normalizeDateFields(profileData),
      );
      profiles.value.push(response.data);
      return response.data;
    } catch (err) {
      error.value = err.response?.data || "Failed to create profile";
      console.error("Create profile error:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateProfile = async (id, profileData) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.put(
        `/profiles/${id}/`,
        normalizeDateFields(profileData),
      );
      const index = profiles.value.findIndex((p) => p.id === id);
      if (index !== -1) {
        profiles.value[index] = response.data;
      }
      if (currentProfile.value?.id === id) {
        currentProfile.value = response.data;
      }
      return response.data;
    } catch (err) {
      error.value = err.response?.data || "Failed to update profile";
      console.error("Update profile error:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteProfile = async (id) => {
    loading.value = true;
    error.value = null;
    try {
      await api.delete(`/profiles/${id}/`);
      profiles.value = profiles.value.filter((p) => p.id !== id);
      if (currentProfile.value?.id === id) {
        currentProfile.value = null;
      }
      return true;
    } catch (err) {
      error.value = err.response?.data?.detail || "Failed to delete profile";
      console.error("Delete profile error:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const createRelatedItem = async (section, profileId, data) => {
    loading.value = true;
    error.value = null;
    try {
      const payload = normalizeDateFields({ ...data, profile: profileId });
      const response = await api.post(`/${API_SECTIONS[section]}/`, payload);
      if (currentProfile.value?.id === profileId) {
        const key = section === "workExperience" ? "work_experiences" : section;
        currentProfile.value[key].push(response.data);
      }
      sectionItems.value[section].push(response.data);
      return response.data;
    } catch (err) {
      error.value = err.response?.data || `Failed to create ${section}`;
      console.error(`Create ${section} error:`, err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateRelatedItem = async (section, itemId, data) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.put(
        `/${API_SECTIONS[section]}/${itemId}/`,
        normalizeDateFields(data),
      );
      if (currentProfile.value) {
        const key = section === "workExperience" ? "work_experiences" : section;
        const index = currentProfile.value[key].findIndex(
          (item) => item.id === itemId,
        );
        if (index !== -1) {
          currentProfile.value[key][index] = response.data;
        }
      }
      const sectionIndex = sectionItems.value[section].findIndex(
        (item) => item.id === itemId,
      );
      if (sectionIndex !== -1) {
        sectionItems.value[section][sectionIndex] = response.data;
      }
      return response.data;
    } catch (err) {
      error.value = err.response?.data || `Failed to update ${section}`;
      console.error(`Update ${section} error:`, err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteRelatedItem = async (section, itemId) => {
    loading.value = true;
    error.value = null;
    try {
      await api.delete(`/${API_SECTIONS[section]}/${itemId}/`);
      if (currentProfile.value) {
        const key = section === "workExperience" ? "work_experiences" : section;
        currentProfile.value[key] = currentProfile.value[key].filter(
          (item) => item.id !== itemId,
        );
      }
      sectionItems.value[section] = sectionItems.value[section].filter(
        (item) => item.id !== itemId,
      );
      return true;
    } catch (err) {
      error.value = err.response?.data?.detail || `Failed to delete ${section}`;
      console.error(`Delete ${section} error:`, err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchSectionItems = async (section) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/${API_SECTIONS[section]}/`);
      sectionItems.value[section] = response.data;
      return response.data;
    } catch (err) {
      error.value = err.response?.data?.detail || `Failed to fetch ${section}`;
      console.error(`Fetch ${section} error:`, err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    profiles,
    currentProfile,
    sectionItems,
    loading,
    error,
    fetchProfiles,
    fetchProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    createRelatedItem,
    updateRelatedItem,
    deleteRelatedItem,
    fetchSectionItems,
  };
});

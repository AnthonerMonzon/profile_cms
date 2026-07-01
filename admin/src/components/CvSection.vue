<template>
  <div class="cv-section">
    <div class="section-header">
      <h3>{{ title }}</h3>
      <button
        v-if="authStore.isSuperAdmin || authStore.isEditor"
        @click="$emit('add')"
        class="add-btn"
      >
        + Add
      </button>
    </div>

    <table v-if="items.length > 0">
      <thead>
        <tr>
          <th v-for="col in columns" :key="col.key">{{ col.label }}</th>
          <th v-if="authStore.isSuperAdmin || authStore.isEditor">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td v-for="col in columns" :key="col.key">
            {{ formatValue(item, col.key) }}
          </td>
          <td
            v-if="authStore.isSuperAdmin || authStore.isEditor"
            class="actions"
          >
            <button @click="$emit('edit', item)" class="edit-btn">Edit</button>
            <button @click="$emit('delete', item)" class="delete-btn">
              Delete
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-else class="empty">No {{ title.toLowerCase() }} entries.</div>
  </div>
</template>

<script setup>
import { useAuthStore } from "../stores/auth";

const authStore = useAuthStore();

defineProps({
  title: { type: String, required: true },
  items: { type: Array, default: () => [] },
  columns: { type: Array, required: true },
});

defineEmits(["add", "edit", "delete"]);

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
</script>

<style scoped>
.cv-section {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-header h3 {
  color: #2c3e50;
  margin: 0;
}

.add-btn {
  background-color: #27ae60;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}

.add-btn:hover {
  background-color: #219150;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 4px;
  overflow: hidden;
}

th,
td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #ecf0f1;
}

th {
  background-color: #34495e;
  color: white;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.edit-btn {
  background-color: #3498db;
  color: white;
  border: none;
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.edit-btn:hover {
  background-color: #2980b9;
}

.delete-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.delete-btn:hover {
  background-color: #c0392b;
}

.empty {
  text-align: center;
  padding: 1.5rem;
  color: #7f8c8d;
  background: white;
  border-radius: 4px;
}
</style>

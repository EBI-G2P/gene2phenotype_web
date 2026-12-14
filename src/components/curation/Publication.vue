<script>
import { EUROPE_PMC_URL } from "../../utility/UrlConstants.js";
import {
  getAffectedIndividualsInputErrorMsg,
  getFamiliesInputErrorMsg,
} from "../../utility/CurationUtility.js";
import ToolTip from "../tooltip/ToolTip.vue";
import { parseImportedPublicationInformation } from "../../utility/PublicationSourceUtility.js";
export default {
  props: {
    fetchPublications: Function,
    isPublicationsDataLoading: Boolean,
    publicationsErrorMsg: String,
    publications: Object,
    sourceData: Object,
    inputPmids: String,
    isInputPmidsValid: Boolean,
    inputPmidsInvalidMsg: String,
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ["update:publications", "update:inputPmids"],
  data() {
    return {
      EUROPE_PMC_URL,
    };
  },
  components: { ToolTip },
  computed: {
    importedPublicationInformation() {
      return Object.fromEntries(
        Object.entries(this.sourceData?.publications || {}).map(([pmid, value]) => {
          const rows = parseImportedPublicationInformation(value);
          return [
            pmid,
            {
              notes: rows
                .filter((row) => row.label.toLowerCase() === "notes")
                .map((row) => row.value.trim())
                .filter(Boolean)
                .join("\n"),
              details: rows.filter((row) => row.label.toLowerCase() !== "notes"),
            },
          ];
        }),
      );
    },
  },
  methods: {
    inputHandler(key, pmid, inputValue) {
      let updatedPublications = { ...this.publications };
      updatedPublications[pmid][key] = inputValue;
      this.$emit("update:publications", updatedPublications);
    },
    getFamiliesInputErrorMsg,
    getAffectedIndividualsInputErrorMsg,
  },
};
</script>
<template>
  <div class="accordion py-1" id="publication-section">
    <div class="accordion-item">
      <h2 class="accordion-header">
        <button
          class="accordion-button collapsed"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#publication-section-body"
          aria-expanded="false"
          aria-controls="publication-section-body"
        >
          Publications
        </button>
      </h2>
      <div id="publication-section-body" class="accordion-collapse collapse">
        <div class="accordion-body">
          <div class="row g-3 py-3">
            <div class="col-auto">
              <label for="publications-input" class="col-form-label">
                Publication(s)<span class="text-danger">*</span>
              </label>
            </div>
            <div class="col-4">
              <textarea
                :class="
                  isInputPmidsValid ? 'form-control' : 'form-control is-invalid'
                "
                id="publications-input"
                :value="inputPmids"
                :disabled="disabled"
                @input="$emit('update:inputPmids', $event.target.value)"
                rows="3"
                aria-describedby="invalid-publications-input-feedback"
              >
              </textarea>
              <div
                id="invalid-publications-input-feedback"
                class="invalid-feedback"
              >
                {{ inputPmidsInvalidMsg }}
              </div>
              <div class="form-text" id="publications-input-help-text">
                For multiple entries, separate by semicolon
              </div>
            </div>
            <div class="col-auto">
              <button
                type="button"
                class="btn btn-primary mb-3"
                :disabled="disabled"
                @click="fetchPublications"
              >
                <i class="bi bi-plus-circle-fill"></i> Add
              </button>
            </div>
          </div>
          <div
            class="d-flex justify-content-center"
            v-if="isPublicationsDataLoading"
            style="margin-top: 20px; margin-bottom: 20px"
          >
            <div class="spinner-border text-secondary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>
          <div
            class="alert alert-danger mt-3"
            role="alert"
            v-if="publicationsErrorMsg"
          >
            <div>
              <i class="bi bi-exclamation-circle-fill"></i>
              {{ publicationsErrorMsg }}
            </div>
          </div>
          <div v-if="publications && Object.keys(publications).length > 0">
            <div class="d-flex justify-content-between mb-3">
              <div>
                <strong><p>Enter Publications Data</p></strong>
              </div>
              <button
                class="btn btn-outline-danger"
                data-bs-toggle="modal"
                data-bs-target="#remove-publication-modal"
                :disabled="disabled"
              >
                <i class="bi bi-trash-fill"></i> Remove Publication(s)
              </button>
            </div>
            <div
              class="accordion py-1"
              :id="`parent-accordion-${pmid}`"
              v-for="pmid in Object.keys(publications)"
              :key="pmid"
            >
              <div
                class="accordion-item"
                :class="{
                  'publication-has-notes': importedPublicationInformation[pmid]?.notes,
                }"
              >
                <h2 class="accordion-header">
                  <button
                    class="accordion-button"
                    type="button"
                    data-bs-toggle="collapse"
                    :data-bs-target="`#inner-accordion-${pmid}`"
                    aria-expanded="true"
                    :aria-controls="`inner-accordion-${pmid}`"
                  >
                    <span class="flex-shrink-0">PMID: {{ pmid }}</span>
                    <span
                      v-if="importedPublicationInformation[pmid]?.notes"
                      class="publication-notes ms-3 small"
                    >
                      <strong>Note:</strong>
                      {{ importedPublicationInformation[pmid].notes }}
                    </span>
                  </button>
                </h2>
                <div
                  :id="`inner-accordion-${pmid}`"
                  class="accordion-collapse collapse show"
                  :data-bs-parent="`parent-accordion-${pmid}`"
                >
                  <div class="accordion-body">
                    <div
                      v-if="importedPublicationInformation[pmid]?.details.length"
                      class="card source-data-card mb-3"
                    >
                      <h5 class="card-header">Data from imported source</h5>
                      <div class="card-body">
                        <h6 class="fw-bold">
                          PMID: {{ pmid }} information
                          <span v-if="sourceData.name">
                            from {{ sourceData.name }}</span
                          >
                        </h6>
                        <div class="table-responsive">
                          <table class="table table-bordered table-warning mb-1">
                            <tbody>
                              <tr
                                v-for="(row, rowIndex) in importedPublicationInformation[pmid].details"
                                :key="rowIndex"
                              >
                                <th scope="row" class="source-data-label">
                                  {{ row.label }}
                                </th>
                                <td class="source-data-text">
                                  <span v-if="row.value">{{ row.value }}</span>
                                  <span v-else class="text-muted">Not Available</span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <a
                          v-if="sourceData.url"
                          :href="sourceData.url"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="small text-decoration-none"
                        >
                          See details in source
                          <i class="bi bi-box-arrow-up-right"></i>
                        </a>
                      </div>
                    </div>
                    <div class="row g-3">
                      <div class="col-12">
                        <a
                          class="text-decoration-none"
                          :href="EUROPE_PMC_URL + pmid"
                          v-if="pmid"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View Publication
                          <i class="bi bi-box-arrow-up-right"></i>
                        </a>
                      </div>
                      <div class="col-6">
                        <label
                          :for="`publication-pmid-input-${pmid}`"
                          class="form-label"
                        >
                          PMID
                        </label>
                        <input
                          class="form-control"
                          type="text"
                          :value="pmid"
                          aria-label="Publication pmid input"
                          :id="`publication-pmid-input-${pmid}`"
                          disabled
                        />
                      </div>
                      <div class="col-6">
                        <label
                          :for="`publication-year-input-${pmid}`"
                          class="form-label"
                        >
                          Year
                        </label>
                        <input
                          class="form-control"
                          type="text"
                          :id="`publication-year-input-${pmid}`"
                          :value="publications[pmid].year"
                          aria-label="Publication year input"
                          disabled
                        />
                      </div>
                      <div class="col-12">
                        <label
                          :for="`publication-title-input-${pmid}`"
                          class="form-label"
                        >
                          Title
                        </label>
                        <input
                          class="form-control"
                          type="text"
                          :id="`publication-title-input-${pmid}`"
                          :value="publications[pmid].title"
                          aria-label="Publication title input"
                          disabled
                        />
                      </div>
                      <div class="col-12">
                        <label
                          :for="`publication-authors-input-${pmid}`"
                          class="form-label"
                        >
                          Authors
                        </label>
                        <input
                          class="form-control"
                          type="text"
                          :id="`publication-authors-input-${pmid}`"
                          :value="publications[pmid].authors"
                          aria-label="Publication authors input"
                          disabled
                        />
                      </div>
                      <div class="col-md-3">
                        <label
                          :for="`publication-families-input-${pmid}`"
                          class="form-label"
                        >
                          Number of Families
                        </label>
                        <input
                          type="number"
                          :class="
                            getFamiliesInputErrorMsg(
                              publications[pmid].families,
                              publications[pmid].affectedIndividuals,
                            )
                              ? 'form-control is-invalid'
                              : 'form-control'
                          "
                          :id="`publication-families-input-${pmid}`"
                          min="0"
                          :value="publications[pmid].families"
                          :disabled="disabled"
                          @input="
                            inputHandler(
                              'families',
                              pmid,
                              Number($event.target.value),
                            )
                          "
                          aria-describedby="invalid-families-input-feedback"
                        />
                        <div
                          id="invalid-families-input-feedback"
                          class="invalid-feedback"
                        >
                          {{
                            getFamiliesInputErrorMsg(
                              publications[pmid].families,
                              publications[pmid].affectedIndividuals,
                            )
                          }}
                        </div>
                      </div>
                      <div class="col-md-3">
                        <label
                          :for="`publication-affected-individuals-input-${pmid}`"
                          class="form-label"
                        >
                          Affected Individuals
                        </label>
                        <input
                          type="number"
                          :class="
                            getAffectedIndividualsInputErrorMsg(
                              publications[pmid].families,
                              publications[pmid].affectedIndividuals,
                            )
                              ? 'form-control is-invalid'
                              : 'form-control'
                          "
                          :id="`publication-affected-individuals-input-${pmid}`"
                          min="0"
                          :value="publications[pmid].affectedIndividuals"
                          :disabled="disabled"
                          @input="
                            inputHandler(
                              'affectedIndividuals',
                              pmid,
                              Number($event.target.value),
                            )
                          "
                          aria-describedby="invalid-affected-individuals-input-feedback"
                        />
                        <div
                          id="invalid-affected-individuals-input-feedback"
                          class="invalid-feedback"
                        >
                          {{
                            getAffectedIndividualsInputErrorMsg(
                              publications[pmid].families,
                              publications[pmid].affectedIndividuals,
                            )
                          }}
                        </div>
                      </div>
                      <div class="col-md-3">
                        <label
                          :for="`publication-consanguineous-input-${pmid}`"
                          class="form-label"
                          >Consanguineous</label
                        >
                        <select
                          :id="`publication-consanguineous-input-${pmid}`"
                          class="form-select"
                          :value="publications[pmid].consanguineous"
                          :disabled="disabled"
                          @input="
                            inputHandler(
                              'consanguineous',
                              pmid,
                              $event.target.value,
                            )
                          "
                        >
                          <option value="unknown">Unknown</option>
                          <option value="yes">Yes</option>
                          <option value="no">No</option>
                        </select>
                      </div>
                      <div class="col-md-3">
                        <label
                          :for="`publication-ancestries-input-${pmid}`"
                          class="form-label"
                        >
                          Ancestries
                        </label>
                        <input
                          type="text"
                          class="form-control"
                          :id="`publication-ancestries-input-${pmid}`"
                          :value="publications[pmid].ancestries"
                          :disabled="disabled"
                          @input="
                            inputHandler(
                              'ancestries',
                              pmid,
                              $event.target.value,
                            )
                          "
                        />
                      </div>
                      <div class="col-12">
                        <label
                          :for="`publication-comment-input-${pmid}`"
                          class="form-label"
                        >
                          Comment (Private
                          <ToolTip
                            toolTipText="This comment will only be visible to logged-in users"
                          />)
                        </label>
                        <textarea
                          class="form-control"
                          :id="`publication-comment-input-${pmid}`"
                          rows="3"
                          :value="publications[pmid].comment"
                          :disabled="disabled"
                          @input="
                            inputHandler('comment', pmid, $event.target.value)
                          "
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.source-data-card,
.publication-has-notes,
.publication-has-notes > .accordion-header > .accordion-button {
  background-color: #fff3cd;
}
.source-data-label {
  width: 20%;
}
.publication-notes {
  min-width: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.source-data-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>

<script>
import VariantTypes from "./VariantTypes.vue";
import VariantConsequences from "./VariantConsequences.vue";
import { parseImportedVariantInformation } from "../../utility/VariantInformationUtility.js";
export default {
  props: {
    pmidList: Array,
    variantTypes: Object,
    variantDescriptions: Object,
    variantConsequences: Object,
    sourceData: Object,
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: [
    "updateVariantTypes",
    "update:variantDescriptions",
    "updateVariantConsequences",
  ],
  computed: {
    importedVariantInformation() {
      return parseImportedVariantInformation(
        this.sourceData?.variant_information,
      );
    },
  },
  methods: {
    variantDescriptionsInputHandler(pmid, inputValue) {
      let updatedVariantDescriptions = { ...this.variantDescriptions };
      updatedVariantDescriptions[pmid].description = inputValue;
      this.$emit("update:variantDescriptions", updatedVariantDescriptions);
    },
  },
  components: { VariantTypes, VariantConsequences },
};
</script>
<template>
  <div class="accordion py-1" id="variant-info-section">
    <div class="accordion-item">
      <h2 class="accordion-header">
        <button
          class="accordion-button collapsed"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#variant-info-section-body"
          aria-expanded="false"
          aria-controls="variant-info-section-body"
        >
          Variant Information
        </button>
      </h2>
      <div id="variant-info-section-body" class="accordion-collapse collapse">
        <div class="accordion-body">
          <template v-if="sourceData?.variant_information">
            <div class="card source-data-card">
              <h5 class="card-header">Data from imported source</h5>
              <div class="card-body">
                <h6 class="fw-bold">
                  Variant information
                  <span v-if="sourceData.name">
                    from {{ sourceData.name }}</span
                  >
                </h6>
                <div class="table-responsive mt-3">
                  <table class="table table-bordered table-warning mb-1">
                    <thead>
                      <tr>
                        <th scope="col">PMID</th>
                        <th scope="col">Variant</th>
                        <th scope="col">Observed genotype</th>
                        <th scope="col">Variant origin</th>
                        <th scope="col">Variant consequence</th>
                      </tr>
                    </thead>
                    <tbody>
                      <template
                        v-for="(section, sectionIndex) in importedVariantInformation"
                        :key="sectionIndex"
                      >
                        <template v-if="section.variants?.length">
                          <tr
                            v-for="(variant, variantIndex) in section.variants"
                            :key="variantIndex"
                          >
                            <td>{{ section.pmid }}</td>
                            <td
                              v-for="field in [
                                'variant',
                                'observed_genotype',
                                'variant_origin',
                                'variant_consequence',
                              ]"
                              :key="field"
                              class="source-data-text"
                            >
                              <span
                                v-if="variant[field] != null && variant[field] !== ''"
                              >
                                {{ variant[field] }}
                              </span>
                              <span v-else class="text-muted">Not Available</span>
                            </td>
                          </tr>
                        </template>
                        <tr v-else>
                          <td>{{ section.pmid || 'Not Available' }}</td>
                          <td colspan="4" class="source-data-text">
                            <span v-if="section.variants === null && section.text">
                              {{ section.text }}
                            </span>
                            <span v-else class="text-muted">Not Available</span>
                          </td>
                        </tr>
                      </template>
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
            <hr />
          </template>
          <form>
            <VariantTypes
              :pmidList="pmidList"
              :variantTypes="variantTypes"
              :disabled="disabled"
              @update-variant-types="
                (updatedVariantTypes) =>
                  $emit('updateVariantTypes', updatedVariantTypes)
              "
            />
            <div class="row g-3 px-3 pt-3">
              <div class="col-12"><h5>Variant Description</h5></div>
            </div>
            <div
              v-if="
                variantDescriptions &&
                Object.keys(variantDescriptions).length > 0
              "
            >
              <div
                class="row g-3 px-3 py-3"
                v-for="pmid in Object.keys(variantDescriptions)"
              >
                <div class="col-12">
                  <strong>
                    <p class="mb-0">Publication (PMID: {{ pmid }})</p>
                  </strong>
                </div>
                <div class="col-auto">
                  <label
                    :for="`variant-description-input-${pmid}`"
                    class="col-form-label"
                  >
                    Description (HGVS)
                  </label>
                </div>
                <div class="col-6">
                  <input
                    class="form-control"
                    :id="`variant-description-input-${pmid}`"
                    :value="variantDescriptions[pmid].description"
                    :disabled="disabled"
                    @input="
                      variantDescriptionsInputHandler(pmid, $event.target.value)
                    "
                    placeholder="Eg. ENST00000641515:c.4A>C"
                  />
                  <div class="form-text" id="publications-input-help-text">
                    Please follow
                    <a
                      class="text-decoration-none"
                      href="https://hgvs-nomenclature.org/stable/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      HGVS Nomenclature
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="row g-3 px-3 pt-3">
              <div class="col-12">
                <div class="alert alert-warning mb-0" role="alert">
                  <i class="bi bi-exclamation-circle-fill"></i>
                  Please enter at least one publication to complete the
                  <strong>Variant Description</strong> section.
                </div>
              </div>
            </div>
            <VariantConsequences
              :variantConsequences="variantConsequences"
              :disabled="disabled"
              @update-variant-consequences="
                (updatedVariantConsequences) =>
                  $emit('updateVariantConsequences', updatedVariantConsequences)
              "
            />
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.source-data-card {
  background-color: #fff3cd;
}
.source-data-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>

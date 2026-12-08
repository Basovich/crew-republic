group "default" {
  targets = ["app"]
}

variable "CI_PROJECT_URL" {
  type = string
  default = ""
  validation {
    condition = CI_PROJECT_URL != ""
    error_message = "The variable 'CI_PROJECT_URL' must not be empty."
  }
}

variable "CI_PROJECT_TITLE" {
  type = string
  default = ""
  validation {
    condition = CI_PROJECT_TITLE != ""
    error_message = "The variable 'CI_PROJECT_TITLE' must not be empty."
  }
}

variable "CI_REGISTRY_IMAGE" {
  type = string
  default = ""
  validation {
    condition = CI_REGISTRY_IMAGE != ""
    error_message = "The variable 'CI_REGISTRY_IMAGE' must not be empty."
  }
}

variable "CI_REGISTRY" {
  type = string
  default = ""
  validation {
    condition = CI_REGISTRY != ""
    error_message = "The variable 'CI_REGISTRY' must not be empty."
  }
}

variable "CI_COMMIT_REF_SLUG" {
  type    = string
  default = ""
  validation {
    condition     = CI_COMMIT_REF_SLUG != ""
    error_message = "The variable 'CI_COMMIT_REF_SLUG' must not be empty."
  }
}

variable "CI_COMMIT_BRANCH" {
  type    = string
  default = ""
}

variable "NEXT_PUBLIC_SITE_URL" {
  type    = string
  default = "https://www.crewrepublic.de"
}

variable "NEXT_PUBLIC_ALLOW_INDEXING" {
  type    = string
  default = "false"
}

variable "NEXT_PUBLIC_ENABLE_ETRACKER" {
  type    = string
  default = "false"
}

variable "NEXT_PUBLIC_ETRACKER_CODE" {
  type    = string
  default = "1BEBdV"
}

target "_common" {
  context = "."
  pull = true
  no-cache = false
  dockerfile = "Dockerfile"
  labels = {
    "org.opencontainers.image.source" = CI_PROJECT_URL
    "org.opencontainers.image.version" = CI_COMMIT_REF_SLUG
    "org.opencontainers.image.vendor" = "Bitburger Braugruppe"
    "org.opencontainers.image.licenses" = "GPL-2.0-or-later"
  }
  args = {
    CI_REGISTRY                 = CI_REGISTRY
    NEXT_PUBLIC_SITE_URL        = NEXT_PUBLIC_SITE_URL
    NEXT_PUBLIC_ALLOW_INDEXING  = NEXT_PUBLIC_ALLOW_INDEXING
    NEXT_PUBLIC_ENABLE_ETRACKER = NEXT_PUBLIC_ENABLE_ETRACKER
    NEXT_PUBLIC_ETRACKER_CODE   = NEXT_PUBLIC_ETRACKER_CODE
  }
}

// Define temporary target to build npm dependencies only once
target "builder" {
  inherits = ["_common"]
  target = "builder"
  output = [{ type = "cacheonly" }]
  cache-from = [
    {
      type = "registry"
      ref = "${CI_REGISTRY_IMAGE}/builder:main"
    },
    {
      type = "registry"
      ref = "${CI_REGISTRY_IMAGE}/builder:staging"
    }
  ]
  cache-to = (CI_COMMIT_BRANCH == "main" || CI_COMMIT_BRANCH == "staging") ? [
    {
      type = "registry"
      ref = "${CI_REGISTRY_IMAGE}/builder:${CI_COMMIT_REF_SLUG}"
      mode = "max"
    }
  ] : []
}

target "app" {
  inherits = ["_common"]
  target = "runner"
  tags = ["${CI_REGISTRY_IMAGE}/app:${CI_COMMIT_REF_SLUG}"]
  cache-from = [
    {
      type = "registry"
      ref = "${CI_REGISTRY_IMAGE}/builder:staging"
    },
    {
      type = "registry"
      ref = "${CI_REGISTRY_IMAGE}/builder:main"
    },
    {
      type = "registry"
      ref = "${CI_REGISTRY_IMAGE}/app:main"
    },
    {
      type = "registry"
      ref = "${CI_REGISTRY_IMAGE}/app:${CI_COMMIT_REF_SLUG}"
    }
  ]
  labels = {
    "org.opencontainers.image.title" = "${CI_PROJECT_TITLE} - Next.js"
    "org.opencontainers.image.base.name" = "${CI_REGISTRY}/bitburger/infrastruktur/docker-base-images/node/24-common:v1-alpine"
  }
}

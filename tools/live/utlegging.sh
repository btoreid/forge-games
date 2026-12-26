#!/bin/bash
# Lar GitHub Actions legge ut til Firebase Hosting uten lagret nøkkel (Workload Identity Federation).
# Kjøres én gang i Cloud Shell:  bash utlegging.sh <firebase-prosjekt> <repo-id>      repo-id: gh api repos/<eier>/<repo> --jq .id
# Bare hovedgrenen i akkurat det repoet slipper til, og tilgangen gjelder bare Hosting.
set -e; P=$1; ID=$2; [[ $P && $ID =~ ^[0-9]+$ ]]; SA=github-utlegging@$P.iam.gserviceaccount.com; export CLOUDSDK_CORE_PROJECT=$P CLOUDSDK_CORE_DISABLE_PROMPTS=1
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com firebasehosting.googleapis.com
gcloud iam service-accounts describe $SA >/dev/null 2>&1 || gcloud iam service-accounts create github-utlegging --display-name="Legger ut nettsiden fra GitHub"
gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --location=global
gcloud iam workload-identity-pools providers describe repo-$ID --location=global --workload-identity-pool=github >/dev/null 2>&1 || gcloud iam workload-identity-pools providers create-oidc repo-$ID --location=global --workload-identity-pool=github \
  --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping=google.subject=assertion.sub,attribute.repository_id=assertion.repository_id \
  --attribute-condition="assertion.repository_id=='$ID' && assertion.ref=='refs/heads/main'"
for i in 1 2 3 4 5 6; do gcloud projects add-iam-policy-binding $P --member=serviceAccount:$SA --role=roles/firebasehosting.admin --condition=None --format=none && break; sleep 5; done
N=$(gcloud projects describe $P --format='value(projectNumber)')
gcloud iam service-accounts add-iam-policy-binding $SA --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository_id/$ID" --format=none
echo "workload_identity_provider: projects/$N/locations/global/workloadIdentityPools/github/providers/repo-$ID"; echo "service_account: $SA"

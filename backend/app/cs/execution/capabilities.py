"""Descriptive provider capabilities; no dispatch, environment flags or admission grant.

Observations must eventually come from reviewed trusted control-plane evidence.
This model is not a security verification service or a student-traffic switch.
"""
from dataclasses import dataclass
from enum import StrEnum

STDIO_CONTRACT='cs-stdio-v1'

class CheckStatus(StrEnum):
    NOT_TESTED='not_tested'
    PASSED='passed'
    FAILED='failed'

@dataclass(frozen=True)
class ProviderCapabilities:
    contract_ids:tuple[str,...]=()
    externally_observed_stdio:bool=False

@dataclass(frozen=True)
class IOReadinessAssessment:
    protocol_supported:bool
    runtime_connectivity:CheckStatus=CheckStatus.NOT_TESTED
    python_compatibility:CheckStatus=CheckStatus.NOT_TESTED
    sandbox_isolation:CheckStatus=CheckStatus.NOT_TESTED
    resource_limits:CheckStatus=CheckStatus.NOT_TESTED
    trusted_comparator:CheckStatus=CheckStatus.NOT_TESTED
    provider_security_review:CheckStatus=CheckStatus.NOT_TESTED

    @property
    def operational_ready(self):
        return self.protocol_supported is True and all(type(check) is CheckStatus and check is CheckStatus.PASSED for check in (
            self.runtime_connectivity,self.python_compatibility,self.sandbox_isolation,
            self.resource_limits,self.trusted_comparator,self.provider_security_review))

    @property
    def student_execution_enabled(self):
        # Descriptive assessments never grant admission. No new provider is registered.
        return False

def assess_stdio(capabilities,**observations):
    supported=type(capabilities) is ProviderCapabilities and capabilities.externally_observed_stdio is True and type(capabilities.contract_ids) is tuple and all(type(value) is str for value in capabilities.contract_ids) and STDIO_CONTRACT in capabilities.contract_ids
    return IOReadinessAssessment(protocol_supported=supported,**observations)

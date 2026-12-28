public with sharing class OpenOpportunitiesController {
    @AuraEnabled(cacheable=true)
    public static List<Opportunity> listForAccount(Id accountId) {
        if (accountId == null ||
            !String.valueOf(accountId).startsWith(Account.SObjectType.getDescribe().getKeyPrefix())) {
            return new List<Opportunity>();
        }

        try {
            return [
                SELECT Id, Name, StageName, CloseDate
                FROM Opportunity
                WHERE AccountId = :accountId AND IsClosed = false
                WITH USER_MODE
                ORDER BY CloseDate ASC, Id ASC
                LIMIT 5
            ];
        } catch (QueryException ex) {
            throw new AuraHandledException('Unable to load open opportunities. Check your access and try again.');
        }
    }
}

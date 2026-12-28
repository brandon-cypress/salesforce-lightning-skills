@IsTest
private class OpenOpportunitiesControllerTest {
    private static String stageApiName(Boolean closedStage) {
        return [
            SELECT ApiName
            FROM OpportunityStage
            WHERE IsActive = true AND IsClosed = :closedStage
            ORDER BY SortOrder
            LIMIT 1
        ].ApiName;
    }

    private static Opportunity deal(Id accountId, String stage, Integer daysOut) {
        return new Opportunity(
            AccountId = accountId,
            Name = 'Sample deal ' + daysOut,
            StageName = stage,
            CloseDate = Date.today().addDays(daysOut)
        );
    }

    @IsTest
    static void returnsFirstFiveOpenDealsForRequestedAccount() {
        Account target = new Account(Name = 'Target account');
        Account other = new Account(Name = 'Other account');
        insert new List<Account>{ target, other };
        String openStage = stageApiName(false);
        String closedStage = stageApiName(true);
        List<Opportunity> deals = new List<Opportunity>{
            deal(target.Id, openStage, 9),
            deal(target.Id, openStage, 4),
            deal(target.Id, openStage, 1),
            deal(target.Id, openStage, 3),
            deal(target.Id, openStage, 1),
            deal(target.Id, openStage, 2),
            deal(target.Id, closedStage, 0),
            deal(other.Id, openStage, 0)
        };
        insert deals;

        Test.startTest();
        List<Opportunity> result = OpenOpportunitiesController.listForAccount(target.Id);
        Test.stopTest();

        List<Id> expected = new List<Id>{ deals[2].Id, deals[4].Id };
        expected.sort();
        expected.addAll(new List<Id>{ deals[5].Id, deals[3].Id, deals[1].Id });
        List<Id> actual = new List<Id>();
        for (Opportunity row : result) {
            actual.add(row.Id);
        }
        Assert.areEqual(expected, actual, 'Only the first five open deals, ordered by date and then Id');
    }

    @IsTest
    static void returnsEmptyForMissingOrUnrelatedContext() {
        Account emptyAccount = new Account(Name = 'No deals');
        insert emptyAccount;
        Assert.isTrue(OpenOpportunitiesController.listForAccount(emptyAccount.Id).isEmpty());
        Assert.isTrue(OpenOpportunitiesController.listForAccount(null).isEmpty());
        Assert.isTrue(OpenOpportunitiesController.listForAccount(UserInfo.getUserId()).isEmpty());
    }
}

// 1. SERVER CONFIGURATION


const SERVERS = [

    {
        title: "CTG Movies",
        url: "https://ctgmovies.com/"
    },

    {
        title: "FTP BD",
        url: "http://server3.ftpbd.net/"
    },

    {
        title: "Dhaka Flix (Samonline)",
        url: "http://172.16.50.4/"
    },

    {
        title: "Ghuri",
        url: "https://103.96.104.6/"
    }

];




// 2. HTML ELEMENTS


const totalCount =
    document.getElementById("totalCount");

const pendingCount =
    document.getElementById("pendingCount");

const passedCount =
    document.getElementById("passedCount");

const failedCount =
    document.getElementById("failedCount");

const currentBox =
    document.getElementById("currentBox");

const currentTitle =
    document.getElementById("currentTitle");

const currentUrl =
    document.getElementById("currentUrl");

const progressBox =
    document.getElementById("progressBox");

const progressFill =
    document.getElementById("progressFill");

const progressText =
    document.getElementById("progressText");

const progressPercent =
    document.getElementById("progressPercent");

const checkButton =
    document.getElementById("checkButton");

const resultsContainer =
    document.getElementById("results");




// 3. RESULT STORAGE


let serverResults = [];




// 4. INITIALIZE

function initialize() {

    totalCount.textContent =
        SERVERS.length;

    pendingCount.textContent =
        SERVERS.length;

    passedCount.textContent =
        "0";

    failedCount.textContent =
        "0";

    resultsContainer.innerHTML = "";

}



// 5. CHECK ALL SERVERS


async function checkAllServers() {

    if (checkButton.disabled) {
        return;
    }


    if (SERVERS.length === 0) {

        alert(
            "No servers have been configured."
        );

        return;

    }


    /*
    Reset
    */

    serverResults = [];

    resultsContainer.innerHTML = "";


    /*
    Counters
    */

    totalCount.textContent =
        SERVERS.length;

    pendingCount.textContent =
        SERVERS.length;

    passedCount.textContent =
        "0";

    failedCount.textContent =
        "0";


    /*
    Button
    */

    checkButton.disabled = true;

    checkButton.textContent =
        "Checking Servers...";


    /*
    Current server
    */

    currentBox.classList.add(
        "show"
    );


    /*
    Progress
    */

    progressBox.classList.add(
        "show"
    );

    progressFill.style.width =
        "0%";

    progressPercent.textContent =
        "0%";

    progressText.textContent =
        "Checking servers...";



    // TEST ONE BY ONE


    for (
        let i = 0;
        i < SERVERS.length;
        i++
    ) {

        const server =
            SERVERS[i];


        /*
        Show current server
        */

        showCurrentServer(
            server
        );


        /*
        Check server
        */

        const result =
            await checkServer(
                server
            );


        /*
        Save result
        */

        serverResults.push(
            result
        );


        /*
        Add result ONLY
        after test completed
        */

        addResultToUI(
            result,
            i
        );


        /*
        Update counters
        */

        updateCounters();


        /*
        Progress
        */

        const progress =
            Math.round(
                (
                    (i + 1) /
                    SERVERS.length
                ) * 100
            );


        progressFill.style.width =
            `${progress}%`;

        progressPercent.textContent =
            `${progress}%`;


        /*
        Small visual delay
        */

        await delay(250);

    }



    // COMPLETE

    currentTitle.textContent =
        "All Servers Checked";


    currentUrl.textContent =
        "Network checking completed";


    progressText.textContent =
        "Checking completed";


    progressPercent.textContent =
        "100%";


    progressFill.style.width =
        "100%";


    /*
    Stop loader
    */

    const loader =
        currentBox.querySelector(
            ".loading-circle"
        );


    if (loader) {

        loader.style.display =
            "none";

    }


    /*
    Enable button
    */

    checkButton.disabled =
        false;

    checkButton.textContent =
        "Check Again";

}




// 6. CURRENT SERVER


function showCurrentServer(server) {

    currentBox.classList.add(
        "show"
    );


    currentTitle.textContent =
        server.title;


    currentUrl.textContent =
        server.url;


    const loader =
        currentBox.querySelector(
            ".loading-circle"
        );


    if (loader) {

        loader.style.display =
            "block";

    }

}




// 7. CHECK SERVER


async function checkServer(server) {

    const startTime =
        performance.now();


    try {

        await fetch(
            server.url,
            {
                method: "GET",
                mode: "no-cors",
                cache: "no-store",
                redirect: "follow",
              
 signal: AbortSignal.timeout(5000)
               
            }
        );


        const responseTime =
            Math.round(
                performance.now() -
                startTime
            );


        /*
        PASS
        */

        return {

            success: true,

            title:
                server.title,

            url:
                server.url,

            responseTime:
                responseTime,

            status:
                "PASS",

            reason:
                "Server is reachable from your current network."

        };

    }


    catch (error) {

        const responseTime =
            Math.round(
                performance.now() -
                startTime
            );


        /*
        FAILED
        */

        return {

            success: false,

            title:
                server.title,

            url:
                server.url,

            responseTime:
                responseTime,

            status:
                "FAILED",

            reason:
                getFailureReason()

        };

    }

}




// 8. ADD RESULT


function addResultToUI(
    result,
    index
) {

    const row =
        document.createElement("div");


    row.className =
        "result-row";


    row.id =
        `result-row-${index}`;


    /*
    PASS
    */

    if (
        result.success === true
    ) {

        row.innerHTML = `

            <div class="result-left">

                <div class="result-name">
                    ${escapeHtml(result.title)}
                </div>

                <div class="result-url">
                    ${escapeHtml(result.url)}
                </div>

                <div class="result-message success-message">
                    ✓ Server is accessible from your network.
                </div>

            </div>


            <div class="result-right">

                <div class="result-status pass">
                    PASS
                </div>

                <div class="result-time">
                    ${result.responseTime} ms
                </div>

                <button
                    class="open-button"
                    type="button"
                    onclick="openServer('${escapeAttribute(result.url)}')"
                >
                    Open Server
                </button>

            </div>

        `;

    }


    /*
    FAILED
    */

    else {

        row.innerHTML = `

            <div class="result-left">

                <div class="result-name">
                    ${escapeHtml(result.title)}
                </div>

                <div class="result-url">
                    ${escapeHtml(result.url)}
                </div>

                <div class="result-message failed-message">
                    ✕ ${escapeHtml(result.reason)}
                </div>

            </div>


            <div class="result-right">

                <div class="result-status failed">
                    FAILED
                </div>

                <div class="result-time">
                    ${result.responseTime} ms
                </div>

                <button
                    class="open-button"
                    type="button"
                    onclick="openServer('${escapeAttribute(result.url)}')"
                >
                    Open Server
                </button>

            </div>

        `;

    }


    /*
    Add after test
    */

    resultsContainer.appendChild(
        row
    );


    /*
    Scroll to new result
    */

    row.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}



// 9. OPEN SERVER


function openServer(url) {

    window.open(
        url,
        "_blank",
        "noopener,noreferrer"
    );

}




// 10. UPDATE COUNTERS


function updateCounters() {

    const total =
        SERVERS.length;


    const completed =
        serverResults.length;


    const passed =
        serverResults.filter(
            result =>
                result.success === true
        ).length;


    const failed =
        serverResults.filter(
            result =>
                result.success === false
        ).length;


    const pending =
        total - completed;


    totalCount.textContent =
        total;

    pendingCount.textContent =
        pending;

    passedCount.textContent =
        passed;

    failedCount.textContent =
        failed;

}




// 11. FAILURE REASON

function getFailureReason() {

    if (
        navigator.onLine === false
    ) {

        return (
            "Your device is currently offline."
        );

    }


    return (
        "Server could not be reached " +
        "from your current network. " +
        "It may be offline, blocked, " +
        "unreachable, or the browser " +
        "may have blocked the request."
    );

}




// 12. DELAY


function delay(milliseconds) {

    return new Promise(
        resolve =>
            setTimeout(
                resolve,
                milliseconds
            )
    );

}




// 13. ESCAPE HTML


function escapeHtml(value) {

    return String(value)

        .replaceAll("&", "&amp;")

        .replaceAll("<", "&lt;")

        .replaceAll(">", "&gt;")

        .replaceAll('"', "&quot;")

        .replaceAll("'", "&#039;");

}




// 14. ESCAPE ATTRIBUTE


function escapeAttribute(value) {

    return String(value)

        .replaceAll(
            "\\",
            "\\\\"
        )

        .replaceAll(
            "'",
            "\\'"
        );

}




// 15. BUTTON EVENT


checkButton.addEventListener(
    "click",
    checkAllServers
);




// 16. START


initialize();
